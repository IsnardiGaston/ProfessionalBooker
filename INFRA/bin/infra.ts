#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
import { DbStack } from "../lib/stored-stack";
import { computedStack } from "../lib/computed-stack";
import { ApiStack } from "../lib/api-stack";

const app = new cdk.App();

// Configuración del proyecto
const projectName = "professional-booker";
const envType = "DEV";

const storedStack = new DbStack(app, "DbStack", {
  projectName,
  envType,
});

const computedStackInstance = new computedStack(app, "ComputedStack", {
  table: storedStack.table,
  gsi1Name: storedStack.gsi1Name,
  gsi2Name: storedStack.gsi2Name,
  gsi3Name: storedStack.gsi3Name,
  envType,
  projectName,
});

const apiStack = new ApiStack(app, "ApiStack", {
  projectName,
  stage: envType,
  lambdaFunctions: computedStackInstance.lambdaFunctions,
});

app.synth();
