import * as iam from "aws-cdk-lib/aws-iam";
import type * as lambda from "aws-cdk-lib/aws-lambda";

/**
 * Agrega policies agrupadas a la *role policy* de la Lambda con SIDs estables.
 * - SID ya no depende de functionName.
 * - Usa el último segmento del construct path (ID del constructo) + el nombre del grupo.
 */
export function addGroupedPoliciesToLambda(
  lambdaFunction: lambda.Function,
  groupedPolicies: Record<string, { actions: string[]; resources: string[] }>
) {
  // ID estable del constructo (si vos usás IDs fijos al crear la Lambda)
  const constructId = lambdaFunction.node.path.split("/").pop() || "Fn";

  for (const [group, policy] of Object.entries(groupedPolicies)) {
    // SID estable por función/grupo (<=128 chars y solo [A-Za-z0-9])
    const sid = normalizeSid(`Fn-${constructId}-${group}`);

    lambdaFunction.addToRolePolicy(
      new iam.PolicyStatement({
        sid,
        effect: iam.Effect.ALLOW,
        actions: dedup(policy.actions),
        resources: dedup(policy.resources),
      })
    );
  }
}

function normalizeSid(s: string): string {
  const normalized = s.replace(/[^0-9A-Za-z]/g, "");
  return normalized.substring(0, 128) || "DefaultPolicySid";
}

function dedup<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}
