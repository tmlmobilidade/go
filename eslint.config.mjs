/* * */

import { node } from '@tmlmobilidade/go-utils-eslint'

/* * */

export default [
  ...node,
  {
    files: ['.agents/scripts/*.mjs'],
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ['.agents/scripts/*.mjs'] },
      },
    },
  },
]
