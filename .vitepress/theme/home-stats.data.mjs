import { recommendations } from './home-copy.mjs'
import { computeHomeData, recommendationFile } from './home-data.mjs'

export default {
  watch: [
    '../../references/articles.md',
    '../../works/*.md',
    '../../concepts/*.md',
    '../../thinking/*.md',
    '../../feedback/*.md',
    '../../scripts/check-consistency.sh',
    ...recommendations.map(({ href }) => '../../' + recommendationFile(href)),
  ],
  load: computeHomeData,
}
