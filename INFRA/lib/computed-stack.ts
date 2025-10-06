import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import { lambdas } from "./lambdas";
import { LayersConstruct } from "./lambdas/layer";
import { addGroupedPoliciesToLambda } from "./lambdas/policy";

export interface computedStackProps extends cdk.StackProps {
  envType: string;
  projectName: string;
  table: dynamodb.Table; // usar ITable para desacoplar stacks
  gsi1Name: string;
  gsi2Name: string;
  gsi3Name: string;
}
export interface LambdaAPI extends lambda.Function {
  method?: string;
  name?: string;
  apiPath?: string[];
  requireAuth?: boolean;
}

export class computedStack extends cdk.Stack {
  public readonly lambdaFunctions: { [key: string]: LambdaAPI };
  constructor(scope: Construct, id: string, props: computedStackProps) {
    super(scope, id, props);

    // Agregar tags para identificar el proyecto y monitoreo
    cdk.Tags.of(this).add("Project", props.projectName);
    cdk.Tags.of(this).add("Environment", props.envType);
    cdk.Tags.of(this).add("Component", "API");
    cdk.Tags.of(this).add("CostCenter", "chatbotgi-api");
    const layerConstruct = new LayersConstruct(this, "LayersConstruct", {
      envType: props.envType,
      projectName: props.projectName,
    });

    const lambdaConfig = lambdas({ table: props.table, gsi1Name: props.gsi1Name, gsi2Name: props.gsi2Name, gsi3Name: props.gsi3Name });
    this.lambdaFunctions = {};
    const lambdaFunctions: { [key: string]: lambda.Function } = {};

    for (const lambdaFunction of lambdaConfig) {
      const lambdaFn = new lambda.Function(this, lambdaFunction.name + "-Fn-" + props.envType, {
        ...lambdaFunction,
        functionName: lambdaFunction.name + "-Fn-" + props.envType,
        layers: [layerConstruct.awsResourcesLayer],
      }) as LambdaAPI;

      lambdaFn.addEnvironment("LOG_LEVEL", "debug");

      // Agregar las propiedades adicionales de LambdaAPI
      lambdaFn.method = lambdaFunction.method;
      lambdaFn.name = lambdaFunction.name;
      lambdaFn.apiPath = lambdaFunction.apiPath;
      lambdaFn.requireAuth = lambdaFunction.requireAuth;

      this.lambdaFunctions[lambdaFunction.name] = lambdaFn;
      if (lambdaFunction.policiesByService) {
        addGroupedPoliciesToLambda(this.lambdaFunctions[lambdaFunction.name], lambdaFunction.policiesByService);
      }
    }

    for (const lambda of lambdaConfig) {
      new cdk.CfnOutput(this, `${lambda.name}FnName`, {
        value: this.lambdaFunctions[lambda.name].functionName,
      });
    }
  }
}
