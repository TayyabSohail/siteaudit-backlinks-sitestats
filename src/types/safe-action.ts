export type NextSafeActionErrorObject = {
  serverError?: string;
  validationErrors?:
    | {
        formErrors: string[];
        fieldErrors: {
          [key: string]: string[] | undefined;
        };
      }
    | undefined;
  [key: string]: unknown;
};
