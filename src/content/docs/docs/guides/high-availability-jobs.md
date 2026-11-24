---
title: Set up high availability jobs
description: Create an HA worker group, balance fresh job runs and understand worker loss, restart recovery and reruns.
---

An **HA Group** is a pool of clients that can do the same job. Each fresh run chooses one healthy, authorized worker and executes the complete ordered workflow there. Use it for work that should happen once, such as polling a shared service or generating a report.

| You need… | Use… |
| --- | --- |
| One available worker to handle each run | An **HA Group**. |
| The job to run on every chosen machine | **Selected nodes** or **Node filter** in the [job editor](/docs/guides/jobs/). |
| An investigation to run on the machine named by an event | **Provided at run time**, with the event's client ID supplied by a [Flow](/docs/guides/flows/). |

HA selection happens when a new run is accepted. Once a run has its worker, it stays attached to that worker. NetRatel records the execution and checks its outcome if the connection is lost.

## Before you begin

Prepare at least two enrolled clients in the same tenant. Each needs the runners, installed dependencies, credentials and network access the job uses. A group doesn't copy local files between workers or make a local resource available on another machine.

For protected inputs and credential handling, see [Secrets and credentials](/docs/guides/secrets-and-credentials/).

Confirm both clients are enabled and connected. You need tenant administration permission to create or change a group, plus permission to manage and run the job. Group membership doesn't grant permission to execute work on its clients.

Choose a small read-only job for the first test. Its output should identify the worker and show a result you can recognize.

## Create the worker group

1. Open **Fleet → Tenants** at `/tenants`.
2. Open the tenant's actions menu and choose **Edit Tenant**.
3. Select **HA Groups**, then **New group**.
4. Enter **Group name** and an optional **Group description**. For example, name a pair of interchangeable workers `Shared service workers`.
5. Leave **Group enabled** on and **Group archived** off.
6. Open the node picker and select the workers. Search and paging preserve your selections.
7. Choose **Save group**.

The saved confirmation shows the member count and group revision. Return to **All groups** to inspect the group's enabled state and online/offline counts.

Groups save independently. **Save tenant changes** and the tenant editor's cancellation action don't undo a group you've already saved.

## Point a job at the group

1. Open **Orchestration → Jobs** at `/jobs`.
2. Create a job or edit an existing definition. Select the same tenant in **Definition**.
3. Open **Targets** and set **Target source** to **HA Group**.
4. Find the group using **Search tenant HA Groups**, then select its name.
5. Open **Execution** and set the expected and grace runtime for the workflow.
6. Configure the ordered steps and inputs, then choose **Save**. For a new job, choose **Create and add steps** before adding its steps.

Every enabled step in that invocation runs on the selected worker. HA runs have one execution slot. Separate invocations can overlap, and each makes its own worker choice.

## Verify that work reaches both workers

1. Choose **Run** on the job and review the selected group and candidate nodes.
2. Choose **Start Run**.
3. Expand the selected node in the run details. Check the step output and the final **Succeeded** state. There should be one worker in this run.
4. Start a few more fresh runs from the job definition. Open **Recent Runs** and compare their selected workers.

NetRatel rotates across the eligible workers using a shared PostgreSQL cursor. With an unchanged available pool, successive runs spread across the members. Other jobs using the same group also use that cursor.

The rotation balances the number of assigned runs. It doesn't choose the lowest CPU load or guarantee equal active load when jobs take different amounts of time. Opening a preview doesn't advance the rotation.

## Check worker loss

Use the test job after its earlier runs have completed:

1. Stop the NetRatel client service on one test worker and wait for it to appear offline.
2. Start a fresh job run. Confirm it uses an available group member and succeeds.
3. Restore the stopped client. Confirm it's connected, then start more fresh runs and check that it receives work again.

An offline worker is skipped for new assignments. Disabled, revoked or unauthorized members are also excluded. If no authorized member has a valid active connection, the run is rejected before a parent run is created. The error is `ha_group_no_healthy_workers` when eligible members exist but none is available.

The connection check establishes dispatch availability. The job's own steps still determine whether an external service, file or other dependency is usable.

## Restart recovery and execution outcomes

NetRatel commits the selected worker, target plan and queued work to PostgreSQL before dispatch. It also records an execution ID for that worker. An API restart can rediscover the queue and inspect the same recorded execution.

| What happened | What NetRatel does |
| --- | --- |
| A worker was unavailable before a fresh run was assigned | Selects another healthy, authorized group member. |
| The API restarts while work is still waiting and hasn't been claimed | Rediscovers the saved queue. Eligible work can continue under its original plan and current permissions. |
| The API stops after claiming a node but before dispatch is proven | Keeps the recorded execution ID. If recovery establishes that dispatch never happened, it can close the run as failed instead of starting that claim again. |
| The worker disconnects after execution may have started | Retains that worker and execution ID. It waits for recorded results or the original reconciliation deadline. It doesn't move the workflow to another worker. |
| The physical outcome can't be established | Reports **Unknown** and avoids launching duplicate work. |
| You choose **Cancel run** | Records the cancellation, closes queued work and requests cancellation of active work. Final status follows the client's result or reconciliation. |

Persistent run records don't make external side effects exactly once. If a step creates a ticket, sends a payment request or changes another system, give that operation an idempotency key or a way to check whether it already happened. For an **Unknown** run, inspect the worker and that system before starting another execution.

HA groups govern worker assignment. Keeping the API and PostgreSQL available is a separate [deployment concern](/docs/deployment/overview/).

## Choose a fresh run or an original-execution rerun

| Action | Target and definition |
| --- | --- |
| Start a fresh run from **Jobs**, a new schedule occurrence or a fresh **Run job** Flow action | Resolves the applicable group and current eligible members, then selects a worker. A published Flow retains its pinned job definition. |
| Retry delivery of an already accepted keyed action or the same schedule occurrence | Returns to the existing run and selected worker. It doesn't advance the group cursor. |
| Use a Flow's **Rerun original execution** action | Retains the original definition, inputs and selected worker. Current permissions are checked again. |

**Rerun original execution** doesn't pick a replacement from the group. Use a fresh run when you intend a new worker selection, after checking the earlier run's outcome. See [Flows](/docs/guides/flows/) for event sources and recovery actions.

## Change or retire a group

Edit the group under the tenant's **HA Groups** section and choose **Save group**. Renaming keeps the group identity. Membership changes apply to fresh runs. An accepted run keeps its selected worker and recorded plan.

Turn **Group enabled** off or **Group archived** on to prevent fresh admissions. Leave the group disabled or archived while its references are still needed. **Delete group** requires existing job and retained Flow references to be removed first.

If another operator changed the group, the stale edit is rejected and your draft remains available. Reconcile it with the saved group before submitting again.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| The group can't be selected | Confirm the tenant, enabled state and archived state. |
| The group has members but no available workers | Check client connections, enabled/revoked state and current execution permissions. Membership alone isn't sufficient. |
| Only one worker receives new runs | Check whether the other members are eligible and connected. Also check whether the run form narrowed the candidate pool. |
| Every group member runs the job | Inspect the saved target source and run details. Fresh HA jobs select one member. Older accepted runs retain their historical target plans. |
| A run fails after an API restart | Inspect its diagnostics. A recorded claim that never reached physical dispatch can be closed as failed without automatic replay. |
| A disconnected worker's run doesn't move elsewhere | An accepted execution remains on its selected worker. Inspect its result before deciding whether to start fresh work. |

## Related pages

- [Build and schedule a job](/docs/guides/jobs/)
- [Create and run scripts](/docs/guides/scripts/)
- [Build event-driven Flows](/docs/guides/flows/)
- [Choose a deployment](/docs/deployment/overview/)
- [Operator policies](/docs/integrations/operator-policies/)

## Resources

- [HA worker selection implementation](https://github.com/BostonTechnologies/netratel/blob/e46bdea5f3bfc217c5e1be270018ad910af9f46b/src/NetRatel/NetRatel.API/Services/Jobs/HaGroupWorkerSelector.cs)
- [Job target plans and recovery design](https://github.com/BostonTechnologies/netratel/blob/e46bdea5f3bfc217c5e1be270018ad910af9f46b/docs/adr/0006-job-target-plans-and-node-orchestration.md)
- [HA admission and worker selection tests](https://github.com/BostonTechnologies/netratel/blob/e46bdea5f3bfc217c5e1be270018ad910af9f46b/src/NetRatel/NetRatel.Tests/API/JobAggregatePostgresTests.Ha.cs)
