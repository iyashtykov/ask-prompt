// A Coach button that uses prompts stored in the organization (Prompt Management).
// API: https://codio.github.io/client/codioIDE.coachBot.html
(function (codioIDE) {
  const coach = codioIDE.coachBot

  // Which prompt to use for which open file. The texts are in the `prompts` folder.
  const PROMPT_BY_FILE = {
    'student_file.py': 'ASK_PROMPT_PYTHON',
    'student_file.java': 'ASK_PROMPT_JAVA',
    'student_file.cpp': 'ASK_PROMPT_CPP'
  }
  const DEFAULT_PROMPT = 'NO_OPEN_FILE'
  const SYSTEM_PROMPT = 'ASK_SYSTEM_PROMPT'

  // Codio replaces this tag with the stored prompt on the server.
  // The tag must be the whole text: "Hello {% prompt 'ID' %}" is sent to the LLM as is.
  const storedPrompt = (id) => `{% prompt '${id}' %}`

  coach.register('askPromptButton', 'Ask a question', async () => {
    let question
    try {
      question = await coach.input('What do you want to ask about this assignment?')
    } catch (error) {
      if (error?.message === 'Cancelled') {
        return // the student left the input, the Coach shows the menu itself
      }
      throw error
    }

    // Read the context after the input: the student could change the code or the page meanwhile.
    const { guidesPage, files } = await coach.getContext()
    const file = files.find(({ path }) => path in PROMPT_BY_FILE)

    await coach.ask({
      systemPrompt: storedPrompt(SYSTEM_PROMPT),
      userPrompt: storedPrompt(file ? PROMPT_BY_FILE[file.path] : DEFAULT_PROMPT),
      // Values for {{"type": "VARIABLE", "name": "..."}} in the stored prompt.
      // INSTRUCTOR_VIEW and STARTER_CODE are not here: the server reads these files itself,
      // so the solution never gets to the browser of the student.
      vars: {
        GUIDE_CONTENT: guidesPage?.content ?? '',
        STUDENT_FILE_CONTENT: file?.content ?? '',
        INPUT: question
      }
    })
  })
})(window.codioIDE)
