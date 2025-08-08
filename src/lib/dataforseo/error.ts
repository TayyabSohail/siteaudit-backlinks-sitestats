import * as dfsClient from 'dataforseo-client';
import z from 'zod';

import { enumToLabel } from '@/utils/string-functions';
const taskSchema = z
  .object({
    status_code: z.number().optional(),
    status_message: z.string().optional(),
    data: z
      .object({
        function: z.string().optional(),
      })
      .passthrough(),
  })
  .passthrough();

const responseSchema = z
  .object({
    status_code: z.number().optional(),
    status_message: z.string().optional(),
    tasks: z.array(taskSchema).optional().nullable(),
  })
  .passthrough();

export const parseDataForSEOError = (
  error: unknown,
  fallbackMessage: string = 'An unexpected server error occurred.',
) => {
  let message = fallbackMessage;
  if (error instanceof dfsClient.ApiException) {
    const parsedRes = responseSchema.safeParse(JSON.parse(error.response));
    if (parsedRes.success) {
      if (
        (parsedRes.data?.status_code ?? 0) > 29999 &&
        parsedRes.data?.status_message
      ) {
        message = `DataForSEO Error: ${parsedRes.data?.status_message} Status code: ${parsedRes.data?.status_code}`;
      }

      const task = parsedRes.data?.tasks?.[0];
      if (task && (task.status_code ?? 0) > 29999 && task.status_message) {
        message = `${task.status_message} This error occured in DataForSEO ${enumToLabel(task.data.function)}. Status code: ${task.status_code}`;
      }
    }
  } else if (error instanceof Error) {
    message = error.message;
  }
  return message;
};

interface BaseResponseWithTask extends dfsClient.IBaseResponseInfo {
  tasks?: (dfsClient.IBaseResponseTaskInfo | undefined)[] | undefined;
}
export const parseDataForSEOResponseError = (
  response?: BaseResponseWithTask | null,
) => {
  response?.tasks?.forEach((task) => {
    if (task?.status_code && task?.status_code > 29999 && task.status_message) {
      throw new Error(
        `DataForSEO Error: ${task.status_message} Status code: ${task.status_code}`,
      );
    }
  });
};
