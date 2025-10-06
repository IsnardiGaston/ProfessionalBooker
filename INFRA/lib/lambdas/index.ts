import { aws_lambda } from "aws-cdk-lib";
import { Table } from "aws-cdk-lib/aws-dynamodb";
import path from "path";

interface LambdaConfig extends aws_lambda.FunctionProps {
  name: string;
  table?: Table;
  policiesByService?: Record<string, { actions: string[]; resources: string[] }>;
  method?: string;
  apiPath?: string[];
  requireAuth?: boolean;
}
interface lambdasProps {
  table: Table;
  gsi1Name: string;
  gsi2Name: string;
  gsi3Name: string;
}
const Method = {
  GET: "GET",
  POST: "POST",
  PUT: "PUT",
  DELETE: "DELETE",
}

export const lambdas = (props: lambdasProps): LambdaConfig[] => {
  return [
    {
      name: "health-check",
      runtime: aws_lambda.Runtime.NODEJS_22_X,
      code: aws_lambda.Code.fromAsset(path.join(__dirname, "../../../BackEnd/dist/lambda")),
      handler: "src/health-check.handler",
      method: "GET",
      apiPath: ["/health-check"],

      environment: {
        TABLE_TURNOS: props.table.tableName,
        GSI1_NAME: props.gsi1Name,
        GSI2_NAME: props.gsi2Name,
        GSI3_NAME: props.gsi3Name,
      },
      policiesByService: {
        dynamodb: {
          actions: [
            "dynamodb:GetItem",
            "dynamodb:PutItem",
            "dynamodb:UpdateItem",
            "dynamodb:DeleteItem",
            "dynamodb:Query",
            "dynamodb:Scan",
            "dynamodb:BatchGetItem",
            "dynamodb:BatchWriteItem",
          ],
          resources: [props.table.tableArn, `${props.table.tableArn}/index/*`],
        },
      },
    },
    {
      name: "create-professional",
      runtime: aws_lambda.Runtime.NODEJS_22_X,
      code: aws_lambda.Code.fromAsset(path.join(__dirname, "../../../BackEnd/dist/lambda")),
      handler: "src/profesional/create-professional.handler",
      method: Method.POST,
      apiPath: ["/professional"],
      environment: {
        TABLE_TURNOS: props.table.tableName,
        GSI1_NAME: props.gsi1Name,
        GSI2_NAME: props.gsi2Name,
        GSI3_NAME: props.gsi3Name,
      },
      policiesByService: {
        dynamodb: {
          actions: [
            "dynamodb:GetItem",
            "dynamodb:PutItem",
            "dynamodb:UpdateItem",
            "dynamodb:DeleteItem",
            "dynamodb:Query",
            "dynamodb:Scan",
            "dynamodb:BatchGetItem",
            "dynamodb:BatchWriteItem",
          ],
          resources: [props.table.tableArn, `${props.table.tableArn}/index/*`],
        },
      },
    },
    {
      name: "update-professional",
      runtime: aws_lambda.Runtime.NODEJS_22_X,
      code: aws_lambda.Code.fromAsset(path.join(__dirname, "../../../BackEnd/dist/lambda")),
      handler: "src/profesional/update-professional.handler",
      method: Method.PUT,
      apiPath: ["/professional"],
      environment: {
        TABLE_TURNOS: props.table.tableName,
        GSI1_NAME: props.gsi1Name,
        GSI2_NAME: props.gsi2Name,
        GSI3_NAME: props.gsi3Name,
      },
      policiesByService: {
        dynamodb: {
          actions: [
            "dynamodb:GetItem",
            "dynamodb:PutItem",
            "dynamodb:UpdateItem",
            "dynamodb:DeleteItem",
            "dynamodb:Query",
            "dynamodb:Scan",
            "dynamodb:BatchGetItem",
            "dynamodb:BatchWriteItem",
          ],
          resources: [props.table.tableArn, `${props.table.tableArn}/index/*`],
        },
      },
    },
    {
      name: "delete-professional",
      runtime: aws_lambda.Runtime.NODEJS_22_X,
      code: aws_lambda.Code.fromAsset(path.join(__dirname, "../../../BackEnd/dist/lambda")),
      handler: "src/profesional/delete-professional.handler",
      method: Method.DELETE,
      apiPath: ["/professional"],
      environment: {
        TABLE_TURNOS: props.table.tableName,
        GSI1_NAME: props.gsi1Name,
        GSI2_NAME: props.gsi2Name,
        GSI3_NAME: props.gsi3Name,
      },
      policiesByService: {
        dynamodb: {
          actions: [
            "dynamodb:GetItem",
            "dynamodb:PutItem",
            "dynamodb:UpdateItem",
            "dynamodb:DeleteItem",
            "dynamodb:Query",
            "dynamodb:Scan",
            "dynamodb:BatchGetItem",
            "dynamodb:BatchWriteItem",
          ],
          resources: [props.table.tableArn, `${props.table.tableArn}/index/*`],
        },
      },
    },
    {
      name: "get-professional",
      runtime: aws_lambda.Runtime.NODEJS_22_X,
      code: aws_lambda.Code.fromAsset(path.join(__dirname, "../../../BackEnd/dist/lambda")),
      handler: "src/profesional/get-professional.handler",
      method: Method.GET,
      apiPath: ["/professional"],
      environment: {
        TABLE_TURNOS: props.table.tableName,
        GSI1_NAME: props.gsi1Name,
        GSI2_NAME: props.gsi2Name,
        GSI3_NAME: props.gsi3Name,
      },
      policiesByService: {
        dynamodb: {
          actions: [
            "dynamodb:GetItem",
            "dynamodb:PutItem",
            "dynamodb:UpdateItem",
            "dynamodb:DeleteItem",
            "dynamodb:Query",
            "dynamodb:Scan",
            "dynamodb:BatchGetItem",
            "dynamodb:BatchWriteItem",
          ],
          resources: [props.table.tableArn, `${props.table.tableArn}/index/*`],
        },
      },
    },
    {
      name: "set-monthly-availability",
      runtime: aws_lambda.Runtime.NODEJS_22_X,
      code: aws_lambda.Code.fromAsset(path.join(__dirname, "../../../BackEnd/dist/lambda")),
      handler: "src/availability/set-monthly-availability.handler",
      method: Method.POST,
      apiPath: ["/professional/availability"],
      environment: {
        TABLE_TURNOS: props.table.tableName,
        GSI1_NAME: props.gsi1Name,
        GSI2_NAME: props.gsi2Name,
        GSI3_NAME: props.gsi3Name,
      },
      policiesByService: {
        dynamodb: {
          actions: [
            "dynamodb:GetItem",
            "dynamodb:PutItem",
            "dynamodb:UpdateItem",
            "dynamodb:DeleteItem",
            "dynamodb:Query",
            "dynamodb:Scan",
            "dynamodb:BatchGetItem",
            "dynamodb:BatchWriteItem",
          ],
          resources: [props.table.tableArn, `${props.table.tableArn}/index/*`],
        },
      },
    },
    {
      name: "get-monthly-availability",
      runtime: aws_lambda.Runtime.NODEJS_22_X,
      code: aws_lambda.Code.fromAsset(path.join(__dirname, "../../../BackEnd/dist/lambda")),
      handler: "src/availability/get-monthly-availability.handler",
      method: Method.GET,
      apiPath: ["/professional/availability"],
      environment: {
        TABLE_TURNOS: props.table.tableName,
        GSI1_NAME: props.gsi1Name,
        GSI2_NAME: props.gsi2Name,
        GSI3_NAME: props.gsi3Name,
      },
      policiesByService: {
        dynamodb: {
          actions: [
            "dynamodb:GetItem",
            "dynamodb:PutItem",
            "dynamodb:UpdateItem",
            "dynamodb:DeleteItem",
            "dynamodb:Query",
            "dynamodb:Scan",
            "dynamodb:BatchGetItem",
            "dynamodb:BatchWriteItem",
          ],
          resources: [props.table.tableArn, `${props.table.tableArn}/index/*`],
        },
      },
    },
    {
      name: "generate-slots",
      runtime: aws_lambda.Runtime.NODEJS_22_X,
      code: aws_lambda.Code.fromAsset(path.join(__dirname, "../../../BackEnd/dist/lambda")),
      handler: "src/availability/generate.handler",
      method: Method.POST,
      apiPath: ["/professional/slots/generate"],
      environment: {
        TABLE_TURNOS: props.table.tableName,
        GSI1_NAME: props.gsi1Name,
        GSI2_NAME: props.gsi2Name,
        GSI3_NAME: props.gsi3Name,
      },
      policiesByService: {
        dynamodb: {
          actions: [
            "dynamodb:GetItem",
            "dynamodb:PutItem",
            "dynamodb:UpdateItem",
            "dynamodb:DeleteItem",
            "dynamodb:Query",
            "dynamodb:Scan",
            "dynamodb:BatchGetItem",
            "dynamodb:BatchWriteItem",
          ],
          resources: [props.table.tableArn, `${props.table.tableArn}/index/*`],
        },
      },
    },
  ];
};
