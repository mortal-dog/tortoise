import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const manifest = join(root, 'package.json')
const lockfile = join(root, 'pnpm-lock.yaml')
const versionPattern = /^(\d+)\.(\d+)\.(\d+)(?:-([\da-z.-]+))?(?:\+[\da-z.-]+)?$/i

function compareVersions(left, right) {
  const a = left.match(versionPattern)
  const b = right.match(versionPattern)
  for (const part of [1, 2, 3]) {
    const order = Number(a[part]) - Number(b[part])
    if (order) return order
  }
  if (!a[4] || !b[4]) return Number(!a[4]) - Number(!b[4])
  const leftTags = a[4].split('.')
  const rightTags = b[4].split('.')
  for (let i = 0; i < Math.min(leftTags.length, rightTags.length); i++) {
    const x = leftTags[i]
    const y = rightTags[i]
    if (x === y) continue
    const numericX = /^\d+$/.test(x)
    const numericY = /^\d+$/.test(y)
    if (numericX && numericY) return Number(x) - Number(y)
    if (numericX !== numericY) return numericX ? -1 : 1
    return x < y ? -1 : 1
  }
  return leftTags.length - rightTags.length
}

function pnpm(args, cwd = root, capture = false) {
  const result = spawnSync('pnpm', args, {
    cwd,
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
  })
  if (result.error) throw result.error
  if (result.status !== 0) {
    throw new Error(`pnpm ${args.join(' ')} exited with ${result.signal ?? result.status}`)
  }
  return result.stdout
}

function installedVersion(cwd) {
  const version = pnpm(['--version'], cwd, true).trim().split(/\r?\n/).at(-1)
  if (!versionPattern.test(version)) throw new Error(`Could not read the pnpm version: ${version}`)
  return version
}

function initialize() {
  const args = process.argv.slice(2)
  const frozen = args.length === 1 && args[0] === '--frozen-lockfile'
  if (args.length && !frozen) throw new Error('Usage: pnpm run init [--frozen-lockfile]')

  const source = readFileSync(manifest, 'utf8')
  const pin = JSON.parse(source).packageManager
  const pinned = typeof pin === 'string' && pin.startsWith('pnpm@') && pin.slice(5).split('+')[0]
  if (!pinned || !versionPattern.test(pinned)) {
    throw new Error('Set an exact pnpm version in package.json packageManager.')
  }

  // Corepack and pnpm can select a version from the project. Read the PATH
  // version and self-update in an empty directory to target the machine.
  const outsideProject = mkdtempSync(join(tmpdir(), 'pnpm-init-'))
  let version
  try {
    version = installedVersion(outsideProject)
    if (frozen && version !== pinned) {
      throw new Error(`Frozen install requires pnpm ${pinned}. PATH has ${version}.`)
    }
    if (compareVersions(version, pinned) < 0) {
      console.log(`pnpm ${version} is older than ${pinned}. Running pnpm self-update.`)
      pnpm(['self-update'], outsideProject)
      version = installedVersion(outsideProject)
      if (compareVersions(version, pinned) < 0) {
        throw new Error(`PATH still has pnpm ${version}. Put the updated pnpm on PATH and retry.`)
      }
    }
  } finally {
    rmSync(outsideProject, { recursive: true, force: true })
  }

  if (version === pinned) {
    pnpm(['install', ...args])
    return
  }

  // Preserve the rest of the manifest and restore the pin and lockfile if
  // installing with the new package manager fails.
  const field = /^([ \t]+"packageManager":[ \t]*)"pnpm@[^"]+"/m
  const next = source.replace(field, `$1"pnpm@${version}"`)
  if (next === source) throw new Error('Could not update the packageManager line in package.json.')
  const previousLock = existsSync(lockfile) ? readFileSync(lockfile) : undefined
  console.log(`Updating the workspace pnpm pin from ${pinned} to ${version}.`)
  writeFileSync(manifest, next)
  try {
    pnpm(['install'])
  } catch (error) {
    if (readFileSync(manifest, 'utf8') === next) {
      writeFileSync(manifest, source)
      if (previousLock) writeFileSync(lockfile, previousLock)
      else rmSync(lockfile, { force: true })
    }
    throw error
  }
}

try {
  initialize()
} catch (error) {
  console.error(`pnpm init: ${error.message}`)
  process.exitCode = 1
}
