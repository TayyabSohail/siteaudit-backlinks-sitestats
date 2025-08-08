'use server';

import {
  SearchOperatorData,
  searchOperatorRequestSchema,
  searchOperatorResponseSchema,
} from '@/schemas/keyword-search/search-operator';

import { labsActionClient } from '@/lib/server/safe-action';
import { getCountryFromDFSCode } from '@/constants/dataforseo/locations';

import { getSearchOperatorCountController } from '@/controller/search-operator-count';

export const checkSearchOperatorCount = labsActionClient
  .schema(searchOperatorRequestSchema)
  .outputSchema(searchOperatorResponseSchema)
  .action(async ({ parsedInput, ctx: { serpClient } }) => {
    try {
      const location = getCountryFromDFSCode(
        parsedInput.locationCode,
      ).countryCode;
      let totalCost = 0;
      const data: SearchOperatorData[] = [];
      const keywordPromises = parsedInput.keywords.map((keyword) =>
        getSearchOperatorCountController(serpClient, {
          keyword,
          locationCode: parsedInput.locationCode,
          searchOperator: parsedInput.searchOperator,
        }),
      );
      await Promise.all(keywordPromises).then((keywordData) => {
        keywordData.forEach((singleItem) => {
          data.push(singleItem.data);
          totalCost += singleItem.cost;
        });
      });

      return {
        data,
        location,
        searchOperator: parsedInput.searchOperator,
        cost: totalCost,
      };
    } catch (error) {
      console.log(
        `Error in search operator count for operator "${parsedInput.searchOperator}"`,
        error,
      );
      throw error;
    }
  });
