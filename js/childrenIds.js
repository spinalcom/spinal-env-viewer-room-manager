import { SpinalGraphService } from "spinal-env-viewer-graph-service";

/**
 * The info.id of every child of a node, on every line of spinal-model-graph. The synchronous getChildrenIds() answers
 * on a hub not converted, and with spinal-model-graph 4 on a converted hub when the node's relations are listed with
 * it (256 children or less, --graph-list-max of the hub); past that it throws SpinalGraphDataError
 * 'children-not-listed' and the ids of that relation are asked to the hub (getChildrenIdsAsync, nothing loaded).
 * @param {SpinalNode} node
 * @returns {Promise<string[]>}
 */
export async function childrenIdsOf(node) {
  try {
    return node.getChildrenIds();
  } catch (error) {
    if (!error || error.code !== "children-not-listed") throw error;
  }
  const ids = [];
  for (const name of node.getRelationNames()) {
    const relation = node._getRelation(name);
    if (!relation) continue;
    if (typeof relation.getChildrenIdsAsync === "function") ids.push(...(await relation.getChildrenIdsAsync()));
    else ids.push(...relation.getChildrenIds());
  }
  return ids;
}

/**
 * SpinalGraphService.getChildrenIds(nodeId) on every layout: the same answer for a node the graph service has
 * (registered) on a hub not converted, the ids asked to the hub past 256 children on a converted hub. A node the
 * service does not have gives what the service gives (undefined).
 * @param {string} nodeId
 * @returns {Promise<string[]>}
 */
export async function childrenIdsOfId(nodeId) {
  const node = SpinalGraphService.getRealNode(nodeId);
  if (!node) return SpinalGraphService.getChildrenIds(nodeId);
  return childrenIdsOf(node);
}
