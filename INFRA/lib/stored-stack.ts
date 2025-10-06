import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";

export interface DbStackProps extends cdk.StackProps {
  projectName: string;
  envType: string;
}

export class DbStack extends cdk.Stack {
  public readonly table: dynamodb.Table;
  public readonly gsi1Name: string;
  public readonly gsi2Name: string;
  public readonly gsi3Name: string; // opcional

  constructor(scope: Construct, id: string, props: DbStackProps) {
    super(scope, id, props);

    // Agregar tags para identificar el proyecto y monitoreo
    cdk.Tags.of(this).add("Project", props.projectName);
    cdk.Tags.of(this).add("Environment", props.envType);
    cdk.Tags.of(this).add("Component", "Database");
    cdk.Tags.of(this).add("CostCenter", "chatbotgi-db");

    this.gsi1Name = "GSI1"; // reservas por usuario
    this.gsi2Name = "GSI2"; // slots por profesional y día
    this.gsi3Name = "GSI3"; // profesionales por especialidad/ciudad (si lo usás)

    this.table = new dynamodb.Table(this, "TurnosTable", {
      tableName: `turnos-${this.region}`, // opcional, ayuda en outputs
      partitionKey: { name: "PK", type: dynamodb.AttributeType.STRING },
      sortKey: { name: "SK", type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      timeToLiveAttribute: "ttl",
      // stream: dynamodb.StreamViewType.NEW_AND_OLD_IMAGES, // habilitalo si vas a usar triggers
      removalPolicy: cdk.RemovalPolicy.DESTROY, // en prod: RETAIN
    });

    this.table.addGlobalSecondaryIndex({
      indexName: this.gsi1Name,
      partitionKey: { name: "GSI1PK", type: dynamodb.AttributeType.STRING },
      sortKey: { name: "GSI1SK", type: dynamodb.AttributeType.STRING },
      // projectionType: dynamodb.ProjectionType.ALL, // default = ALL
    });

    this.table.addGlobalSecondaryIndex({
      indexName: this.gsi2Name,
      partitionKey: { name: "GSI2PK", type: dynamodb.AttributeType.STRING },
      sortKey: { name: "GSI2SK", type: dynamodb.AttributeType.STRING },
    });

    this.table.addGlobalSecondaryIndex({
      indexName: (this.gsi3Name = "GSI3"),
      partitionKey: { name: "GSI3PK", type: dynamodb.AttributeType.STRING },
      sortKey: { name: "GSI3SK", type: dynamodb.AttributeType.STRING },
    });

    // Outputs útiles (para conectar Lambdas/env)
    new cdk.CfnOutput(this, "TableName", { value: this.table.tableName });
    new cdk.CfnOutput(this, "Gsi1Name", { value: this.gsi1Name });
    new cdk.CfnOutput(this, "Gsi2Name", { value: this.gsi2Name });
    new cdk.CfnOutput(this, "Gsi3Name", { value: this.gsi3Name });
  }
}
