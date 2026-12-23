import { test } from '@playwright/test'

type Action = () => Promise<void>

export const given = (title: string, action: Action) => test.step(`Given ${title}`, action)
export const when = (title: string, action: Action) => test.step(`When ${title}`, action)
export const then = (title: string, action: Action) => test.step(`Then ${title}`, action)
