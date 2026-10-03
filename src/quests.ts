export type QuestLine = 'main' | 'cost-of-hope'

export const QUEST_LINES: Record<QuestLine, readonly (readonly string[])[]> = {
  main: [
    ['e01-mq01'],
    ['e02-mq01'],
    ['e02-mq02'],
    ['e02-mq03'],
    ['e02-mq03-c01'],
    ['e03-mq01', 'e03-mq02'],
    ['e03-mq05'],
    ['e03-mq04'],
    ['e03-mq06'],
    ['e04-mq01'],
    ['e04-mq02'],
    ['e05-mq01'],
    ['e05-mq05'],
    ['e05-mq02'],
    ['e05-mq03'],
    ['e05-mq04'],
    ['e06-mq01-c02'],
    ['e06-mq01'],
    ['e06-mq01-c01'],
    ['e06-mq02'],
    ['e06-mq03', 'e06-mq04'],
    ['e07-mq01'],
    ['e07-mq01-c02'],
    ['e07-mq02'],
    ['e07-mq03'],
    ['e07-mq05', 'e07-mq06'],
    ['e08-mq01'],
    ['e08-mq03'],
    ['e08-mq04', 'e08-mq05'],
    ['e09-mq01'],
    ['e10-mq01'],
    ['e10-mq02'],
    ['e11-mq01'],
    ['e11-mq02'],
    ['e11-mq03'],
    ['e11-mq04'],
    ['e12-mq01'],
    ['e14-mq01'],
    ['e14-mq02'],
    ['e15-mq01', 'e15-mq02', 'e15-mq03'],
    ['e16-mq01', 'e16-mq02', 'e16-mq03'],
  ],
  'cost-of-hope': [
    ['coh-terra-incognita'],
    ['coh-step-into-the-unknown'],
    ['coh-unexpected-alliance'],
    ['coh-heart-of-the-iron-forest'],
    ['coh-distant-mirage'],
    ['coh-moving-in-the-shadows'],
    ['coh-shadows-of-the-past', 'coh-origins-of-freedom'],
    ['coh-destructive-power-of-the-mind'],
    ['coh-in-memory-of-the-fallen', 'coh-status-quo'],
    ['coh-dangerous-way'],
    ['coh-road-to-the-center-of-the-storm'],
    ['coh-gunpowder-sweat-and-blood', 'coh-uninvited-guests'],
    ['coh-price-of-a-miracle'],
  ],
}

const POSITION_BY_QUEST = new Map(
  (Object.keys(QUEST_LINES) as QuestLine[]).flatMap((line) =>
    QUEST_LINES[line].flatMap((slot, index) => slot.map((id) => [id, { line, index }] as const)),
  ),
)

export function questPosition(questId: string) {
  return POSITION_BY_QUEST.get(questId) ?? { line: 'main' as QuestLine, index: -1 }
}
