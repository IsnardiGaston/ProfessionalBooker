import * as cdk from "aws-cdk-lib";
import * as lambda from "aws-cdk-lib/aws-lambda";
import { Construct } from "constructs";
import * as path from "node:path";

export interface LayersConstructProps {
  envType: string;
  projectName: string;
}

export class LayersConstruct extends Construct {
  public readonly awsResourcesLayer: lambda.LayerVersion;

  constructor(scope: Construct, id: string, props: LayersConstructProps) {
    super(scope, id);

    this.awsResourcesLayer = new lambda.LayerVersion(this, "AwsResourcesLayer", {
      layerVersionName: `${props.envType}-${props.projectName}-aws-resources`,
      description: "AWS Resources Layer",
      code: lambda.Code.fromAsset(path.join(__dirname, "../../../../BackEnd/dist/layer")),
      compatibleRuntimes: [lambda.Runtime.NODEJS_22_X],
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    this.awsResourcesLayer.addPermission("LayerVersionPermission", {
      accountId: "*",
      organizationId: props.envType === "PRO" ? undefined : undefined,
    });
  }
}
