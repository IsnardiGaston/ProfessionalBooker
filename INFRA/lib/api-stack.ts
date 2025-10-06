import type { Construct } from "constructs";
import * as cdk from "aws-cdk-lib";
import { ApiGatewayConstruct } from "./api-gateway";
import type { LambdaAPI } from "./computed-stack";

interface ApiStackProps extends cdk.StackProps {
  stage: string;
  projectName: string;
  // Referencias de otros stacks
  lambdaFunctions: { [key: string]: LambdaAPI };
}

export class ApiStack extends cdk.Stack {
  public readonly api: ApiGatewayConstruct;

  constructor(scope: Construct, id: string, props: ApiStackProps) {
    super(scope, id, props);

    // Agregar tags para identificar el proyecto y monitoreo
    cdk.Tags.of(this).add("Project", props.projectName);
    cdk.Tags.of(this).add("Environment", props.stage);
    cdk.Tags.of(this).add("Component", "API");
    cdk.Tags.of(this).add("CostCenter", "chatbotgi-api");

    // Convertir el objeto lambdaFunctions a un array para que sea iterable
    const lambdaArray = Object.values(props.lambdaFunctions);

    this.api = new ApiGatewayConstruct(this, "Api", {
      projectName: props.projectName,
      lambdas: lambdaArray,
      stage: props.stage,
    });

    new cdk.CfnOutput(this, "apiGatewayUrl", {
      value: this.api.api.url,
      description: "API Gateway URL",
      exportName: `${props.projectName}-${props.stage}-apiUrl`,
    });
  }
}
