## Issue

Different parts of the app often need to respond when something happens elsewhere. When a task is removed, the related conversations should also be removed. When a conversation module is removed from the app, its related events in other modules should also be removed from the codebase.

Previously, each of these actions was triggered by a direct function call from another module inside the code that deletes the task. As a result, the task module had to know that conversations existed. The modules were tightly coupled, which increased the risk of future problems when any of them changed.

## Solution

To fix this, this change introduces a better usage of the hooking mechanism that comes with Nitropack.

When a task or an agent is removed, its module announces an action - `task:deleted` or `agent:deleted`. Modules that are interested in that action register a listener and handle their own part. For example, the conversations module removes related entries itself. Each listening module keeps its reactions in its own file, so the task module no longer needs to know those exist.

As a result, the modules are less tightly coupled. When something changes in the module that listens for the action, the module that triggers the action does not need to know about it. If the listening module is removed, the triggering module does not care and does not need to be changed.

## Insights

- The action is announced only after the record is really gone, so nothing is cleaned up for a removal that failed.
- Listeners run one after another, and the announcing module waits for them.
- If a listener fails after the record was removed, the cleanup stays unfinished. Issue #130 tracks how to handle that.

## Tests

- [ ] Create a new task, fill the content, upload an image inside the content, and start a conversation.
- [ ] Delete the task and confirm the app returns to the task list and the task is gone.
- [ ] Confirm that related uploads and conversations are gone too.

## References

- https://github.com/coditive-com/coditive.space/issues/130
- https://claude.ai/code/session_01MakqKhq3MWshCGenwJb1tW
