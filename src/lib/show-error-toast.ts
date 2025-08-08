import { toast } from 'sonner';

import { enumToLabel } from '@/utils/string-functions';

import { NextSafeActionErrorObject } from '@/types/safe-action';

export function showErrorToast(error: NextSafeActionErrorObject) {
  if (error.serverError) {
    toast.error('Server Error', {
      description: error.serverError,
    });
  }

  if (error.validationErrors) {
    if (error.validationErrors.formErrors.length > 0) {
      error.validationErrors.formErrors.forEach((formError) => {
        toast.error('Form Error', {
          description: formError,
        });
      });
    }

    Object.entries(error.validationErrors.fieldErrors).forEach(
      ([field, errors]) => {
        if (errors && errors.length > 0) {
          toast.error(`Invalid Input: ${enumToLabel(field)}`, {
            description: errors.join(', '),
          });
        }
      },
    );
  }

  if (!error.serverError && !error.validationErrors) {
    toast.error('An unexpected error occurred');
  }
}
type OnErrorArgs = {
  error: NextSafeActionErrorObject;
  input: unknown;
};
export function onError(args: OnErrorArgs) {
  showErrorToast(args.error);
}
