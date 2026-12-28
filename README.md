# Stored prompts in a Coach extension

A Codio extension that adds an **Ask a question** button to Virtual Coach. The prompts are not in the code: they are stored in the organization (**Prompt Management**), and the extension only sends their IDs.

Why it is useful:

- you change a prompt in the organization settings, without a new release of the extension;
- a prompt can include files that the student must not see, for example the solution. The server adds them, so they never get to the browser of the student.

The prompts here are written for the assignment [custom-llm-prompts](https://github.com/iyashtykov/custom-llm-prompts). Install both to see the whole example.

## How it works

```
student asks a question
  → index.js picks a prompt ID by the open file and sends the ID + variables
  → Codio finds the prompt in the organization and replaces the {{...}} tags
  → the LLM gets the full text, the answer is shown in the Coach
```

The code that does it:

```js
await codioIDE.coachBot.ask({
  systemPrompt: "{% prompt 'ASK_SYSTEM_PROMPT' %}",
  userPrompt: "{% prompt 'ASK_PROMPT_PYTHON' %}",
  vars: { GUIDE_CONTENT: '...', STUDENT_FILE_CONTENT: '...', INPUT: '...' }
})
```

Tags that a stored prompt can have:

| Tag | Replaced with |
|---|---|
| `{{"type": "VARIABLE", "name": "INPUT"}}` | the value from `vars` in `index.js` |
| `{{"type": "INSTRUCTOR_VIEW", "filepath": ".guides/secure/solution_file.py"}}` | a file as the teacher sees it, including files hidden from students |
| `{{"type": "STARTER_CODE", "filepath": "student_file.py"}}` | a file as the student got it at the start, without their changes |

## Prompts

Each file in [prompts](prompts) is one prompt. The file name without `.txt` is the prompt ID.

| Prompt ID | When it is used |
|---|---|
| [`ASK_SYSTEM_PROMPT`](prompts/ASK_SYSTEM_PROMPT.txt) | always, as the system prompt: rules for the tutor |
| [`ASK_PROMPT_PYTHON`](prompts/ASK_PROMPT_PYTHON.txt) | `student_file.py` is open |
| [`ASK_PROMPT_JAVA`](prompts/ASK_PROMPT_JAVA.txt) | `student_file.java` is open |
| [`ASK_PROMPT_CPP`](prompts/ASK_PROMPT_CPP.txt) | `student_file.cpp` is open |
| [`NO_OPEN_FILE`](prompts/NO_OPEN_FILE.txt) | none of these files is open |

## Install

You need to be an owner of the organization.

1. **Add the prompts.** Organization → Prompt Management → Add Prompt. Create all five: the ID from the table, the text from the file.
2. **Add the extension.** Organization → Extensions → Add extension → `https://github.com/iyashtykov/ask-prompt`, then activate it with the plug icon.
3. **Add the assignment** to a course of the same organization and publish it, see [custom-llm-prompts](https://github.com/iyashtykov/custom-llm-prompts).
4. **Turn the extension on.** Course → Overview → assignment Settings → Virtual Coach → **Ask prompt extension**, save.
5. Open the assignment, open the Coach and press **Ask a question**. What to ask and what to expect is in the README of the assignment.

## Use it in your own assignment

1. Write your prompts: copy one from `prompts` and change the paths in `INSTRUCTOR_VIEW` and `STARTER_CODE`.
2. Fork this repo and change `PROMPT_BY_FILE` in `index.js`: open file → prompt ID.
3. To pass more data, add a value to `vars` and a `VARIABLE` tag with the same name to the prompt.
4. Create a GitHub release. After later changes in `index.js` or `metadata.json` create a new one and press **Check for Updates** in the organization extensions. Changes of prompts do not need a release.

## If the answers are strange

There is no error message when a prompt is set up wrong, the LLM just gets a wrong text.

| What you see | Why |
|---|---|
| The Coach does not know the task and asks what you need | The LLM got only the prompt ID as text. Either there is no prompt with this ID in the organization, or the assignment has never been published: stored prompts do not work in the author's project before the first publish |
| The same, and the prompt exists | `{% prompt 'ID' %}` must be the whole text on one line. With other text around it, it is sent as is |
| The answer ignores the solution | A wrong path in `filepath` gives an empty text, without an error |
| The answer uses an old solution | Files are taken from the published version of the assignment: publish again after you change them |

More: [Prompt Management](https://docs.codio.com/instructors/admin/organization/prompt-management.html), [custom Coach extensions](https://docs.codio.com/instructors/setupcourses/custom-coach-extensions.html), [coachBot API](https://codio.github.io/client/codioIDE.coachBot.html). Other parts of the API are shown in [coach-extension](https://github.com/iyashtykov/coach-extension).
