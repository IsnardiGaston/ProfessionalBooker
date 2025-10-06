import { Construct } from "constructs";
import {
  RestApi,
  LambdaIntegration,
  MockIntegration,
  PassthroughBehavior,
  type MethodOptions,
  type IResource,
} from "aws-cdk-lib/aws-apigateway";
import * as cdk from "aws-cdk-lib";
import type { LambdaAPI } from "../computed-stack";

interface ApiGatewayProps extends cdk.StackProps {
  projectName: string;
  lambdas: LambdaAPI[];
  stage: string;
}

export class ApiGatewayConstruct extends Construct {
  public readonly api: RestApi;
  private addedCorsResources = new Set<string>();

  constructor(scope: Construct, id: string, props: ApiGatewayProps) {
    super(scope, id);

    this.api = new RestApi(this, "ApiGateway", {
      restApiName: `${props.projectName}-api-${props.stage}`,
      description: "API Gateway para manejar.",
      deployOptions: {
        stageName: "v1",
      },
    });
    for (const lambda of props.lambdas) {
      if (!lambda.method || !["GET", "POST", "PUT", "DELETE"].includes(lambda.method)) continue;
      if (!lambda.apiPath || lambda.apiPath.length === 0) continue;
      for (const path of lambda.apiPath) {
        const lambdaIntegration = new LambdaIntegration(lambda);
        const pathSegments = path.split("/").filter(Boolean);
        let parent: IResource = this.api.root;

        for (let i = 0; i < pathSegments.length - 1; i++) {
          const segment = this.sanitizeResourceName(pathSegments[i]);
          parent = parent.getResource(segment) || parent.addResource(segment);
          this.addCorsOptions(parent);
        }
        const finalSegment = this.sanitizeResourceName(pathSegments[pathSegments.length - 1]);
        const resource = parent.getResource(finalSegment) || parent.addResource(finalSegment);

        const methodOptions: MethodOptions = {
          methodResponses: this.getCorsResponses(),
        };

        resource.addMethod(lambda.method, lambdaIntegration, methodOptions);
        this.addCorsOptions(resource);
      }
    }
  }

  private sanitizeResourceName(name: string): string {
    return name
      .replace(/([a-z])([A-Z])/g, "$1-$2")
      .replace(/[^a-zA-Z0-9\-\{\}]/g, "-")
      .toLowerCase();
  }

  private getCorsResponses(): MethodOptions["methodResponses"] {
    return [
      {
        statusCode: "200",
        responseParameters: {
          "method.response.header.Access-Control-Allow-Headers": true,
          "method.response.header.Access-Control-Allow-Origin": true,
          "method.response.header.Access-Control-Allow-Methods": true,
        },
      },
    ];
  }
  private addCorsOptions(resource: IResource) {
    const path = resource.node.path;
    if (this.addedCorsResources.has(path)) return;

    resource.addMethod(
      "OPTIONS",
      new MockIntegration({
        integrationResponses: [
          {
            statusCode: "200",
            responseParameters: {
              "method.response.header.Access-Control-Allow-Headers": "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'",
              "method.response.header.Access-Control-Allow-Origin": "'*'",
              "method.response.header.Access-Control-Allow-Methods": "'GET,POST,PUT,DELETE,OPTIONS'",
            },
          },
        ],
        passthroughBehavior: PassthroughBehavior.NEVER,
        requestTemplates: { "application/json": '{"statusCode": 200}' },
      }),
      {
        methodResponses: this.getCorsResponses(),
      }
    );

    this.addedCorsResources.add(path);
  }
}
