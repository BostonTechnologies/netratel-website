---
title: Build and schedule a job
description: Choose job targets, configure ordered steps, control concurrency and inspect scheduled or manual runs.
---

A job runs an ordered set of steps on the clients you choose. Save the definition once, then start it manually, schedule it or call it from a Flow.

| You want to… | Choose… |
| --- | --- |
| Run the workflow once on an available worker | **HA Group**. One healthy, authorized member handles each fresh run. |
| Run the workflow on specific clients | **Selected nodes**. Every selected client gets its own execution. |
| Run on clients matching current inventory | **Node filter**. Each fresh run resolves the matching clients. |
| Supply the target when the job starts | **Provided at run time**. Declare a client ID, hostname or tag input. |

For a pool of interchangeable workers, follow [Set up high availability jobs](/docs/guides/high-availability-jobs/). For maintenance that must reach every selected machine, use selected nodes or a filter.

## Before you begin

Enroll the clients and confirm they appear in the intended tenant. Your account needs permission to manage and run the job, and the selected clients must remain authorized. A group's membership doesn't grant execution permission.

Check that the clients have the shell, dependencies and access required by the steps. For reusable code, prepare and test a [library script](/docs/guides/scripts/) first.

## Create the definition

1. Open **Orchestration → Jobs** at `/jobs` and choose **New Job**.
2. In **Definition**, enter the **Job Name**, tenant and environment. Add a description and folder if useful.
3. In **Targets**, choose the **Target source** and complete its selection. For an HA group, select an enabled group from the same tenant. For selected nodes, use the node picker.
4. In **Execution**, set the runtime limits. For multiple nodes, also set **Thread Count** and **If a node fails**.
5. Choose **Create and add steps**. This creates the job so its steps and parameters can be saved.
6. In **Steps**, choose **Add Step** and put the enabled steps in execution order. Use **RunCommand** for a command, **LibraryScript** for reusable code or **HttpAction** for an HTTP operation.
7. In **Parameters**, choose **Add Param** for inputs the operator or caller must provide. Supported types include strings, integers, booleans, selections, JSON and secrets.
8. Choose **Save**. Keep **Run on a schedule** off until the manual run produces the expected result.

The editor has six sections: **Definition**, **Targets**, **Execution**, **Steps**, **Parameters** and **Schedule**. On a narrow screen, use **Job section** to move between them.

Steps and parameters save as you edit them. **Cancel** discards unsaved definition, target, execution and schedule changes. It doesn't undo steps or parameters that have already been saved.

## Choose a filter or runtime target

Use the filter builder for common properties, or enter an expression in **Node filter expression**.

| Example | Selects |
| --- | --- |
| `hostname: worker-01,worker-02` | Either exact hostname. |
| `tags: Maintenance+Linux` | Clients with both tags. |
| `tags: Maintenance !tags: Excluded` | Maintenance clients without the excluded tag. |
| `os: Linux tags: Maintenance` | Clients matching both properties. |
| `.*` | Every authorized client in the tenant. |

An empty selector doesn't mean every client. Preview pagination also doesn't limit execution: the job resolves the complete matching set.

For **Provided at run time**, set **Runtime target type** and **Runtime target input name**. Use stable client IDs where possible. Hostnames and tags are exact values, and multiple values go on separate lines. **Tags** matches any listed tag unless **Require every listed tag (all-of)** is enabled.

Runtime targets are separate from ordinary script parameters. A Flow can supply them, or a schedule can use complete saved defaults.

## Control concurrency and failures

For selected nodes, filters and runtime target lists, **Thread Count** controls how many clients can run this invocation concurrently. It defaults to 1 and accepts 1–100. Each slot runs one client's complete ordered workflow. Steps on that client remain sequential.

For five target clients, a count of 2 runs up to two workflows at once and starts another when a slot becomes available. The effective count also depends on server capacity. This setting doesn't limit separate invocations of the same job.

An HA run always uses one worker. Increasing a saved thread count doesn't make the job run on every group member.

| **If a node fails** setting | Result |
| --- | --- |
| **Stop starting remaining nodes** | Unstarted nodes are skipped. Already running nodes finish or report their outcome. The overall run fails. |
| **Continue on remaining nodes, then fail the run** | Remaining nodes can start. The overall run still fails if a required node fails. |

An **Unknown** physical outcome stops new node starts under either setting. NetRatel keeps the existing execution identities while it checks their outcome. See [Restart recovery and execution outcomes](/docs/guides/high-availability-jobs/#restart-recovery-and-execution-outcomes).

**Expected Runtime (minutes)** and **Grace Runtime (minutes)** apply to the native workflow after dispatch. Time spent waiting for another node's slot doesn't consume that node's runtime allowance. A Flow can also impose a deadline on its whole job action.

## Run it manually

1. Choose the job's **Run** action.
2. Check the tenant, environment and resolved targets. For an HA group, the listed nodes are the candidate pool. One healthy member will be chosen when the run is accepted.
3. Fill in the inputs. If needed, open **Nodes (count)** to narrow this invocation's selection.
4. Choose **Start Run**. NetRatel opens the run details.

Run resolves targets as the inputs change. You don't need a separate preview action. A one-off node selection changes only that run. For HA, it narrows the pool from which one worker is chosen.

If the saved selection has changed, use **Reload nodes** and review the available clients again. If inputs couldn't be loaded, use **Retry parameters**.

## Inspect the result

Open **Recent Runs**, choose the run and expand a node's hostname, then its steps and output. **Follow selected node** keeps the live output on the node you're inspecting.

An HA run should contain one selected node. A multi-node run should contain the intended complete target set. Check the final **Succeeded** state and the expected output from each required node, rather than treating one successful step as proof that the whole job finished.

The parent run is the overall execution. A task created by one step is only part of it. Node and step details keep output from concurrent clients separate. Keep the run link when handing an issue to another operator.

Use **Cancel run** to request cancellation. NetRatel stops starting queued nodes and requests cancellation of active work. The final state follows the client's result or reconciliation, so the button press isn't itself a completion receipt.

## Add a schedule

1. Edit the job and open **Schedule**.
2. Enable **Run on a schedule**.
3. Set **Repeat** to **Every day** or **Selected days**, then choose the days if needed.
4. Set **Run time** and check the displayed **Timezone**.
5. Choose **Save**.

Each fresh occurrence resolves current group membership or filter results. A retry of the same saved schedule occurrence keeps its original run and targets. A job with runtime targets needs complete saved target defaults before its schedule can be enabled.

If a schedule reports that its configuring identity is unavailable, open it with an authorized account and save it again. Current permissions still apply when scheduled work executes.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| No matching targets | Check the tenant, exact property values and current permissions. Empty filters don't select all clients. |
| No healthy HA workers | Bring an authorized group member online. Check that the group is enabled and that its members remain valid. |
| Targets changed while the form was open | Use **Reload nodes**, review the new selection and submit again. |
| A node is **Skipped** | Inspect the parent result for a prior node failure, cancellation or unknown execution outcome. |
| The run is **Unknown** | Inspect the selected worker and the external system changed by the job before starting fresh work. An interrupted connection doesn't establish whether a command completed. |

## Related pages

- [Set up high availability jobs](/docs/guides/high-availability-jobs/)
- [Create and run scripts](/docs/guides/scripts/)
- [Build event-driven Flows](/docs/guides/flows/)
- [Operator policies](/docs/integrations/operator-policies/)

## Resources

- [Job execution and target contracts](https://github.com/BostonTechnologies/netratel/blob/e46bdea5f3bfc217c5e1be270018ad910af9f46b/docs/operations/JOBS.md)
- [Job editor implementation](https://github.com/BostonTechnologies/netratel/blob/e46bdea5f3bfc217c5e1be270018ad910af9f46b/src/NetRatel/NetRatel.Web/Components/Pages/Jobs/JobEditDialog.razor)

See [Job execution targets and request history](/docs/guides/execution-targets/) to review Clients and reconcile per-node outcomes.
