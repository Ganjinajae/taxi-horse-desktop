# taxi-horse-desktop

A Claude Code mod that puts a Korean taxi meter above the prompt box in the Claude desktop app: a dot-matrix horse gallops while Claude works, next to the time and tokens of the current turn.

Claude 데스크탑 앱의 입력창 위에 택시 미터기를 띄웁니다. Claude가 일하는 동안 도트로 된 말이 달리고, 옆에 이번 작업의 시간과 토큰이 올라갑니다.

![The dot-matrix horse galloping](assets/horse.svg)

## Based on taxi-horse / 원작

The idea and the starting code come from **[felix980131/taxi-horse](https://github.com/felix980131/taxi-horse)** (MIT), which runs a horse beside the spinner in the terminal. Thank you, felix980131!

아이디어와 바탕 코드는 **[felix980131/taxi-horse](https://github.com/felix980131/taxi-horse)** (MIT)에서 가져왔습니다. 원작은 터미널의 스피너 옆에서 말이 달리는 mod입니다.

What this version changes:

- Draws in the desktop app's Code tab, above the prompt box.
- Adds the turn's time and output tokens, like a meter.
- Uses a new dot-matrix horse on the desktop, made for this mod.
- Stays up between turns, with the horse standing still and the last numbers kept.

In the terminal it still draws the original's horse beside the spinner, so install only one of the two there.

## Install / 설치

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `Ganjinajae/taxi-horse-desktop`, then Add plugin.

At the prompt of a Claude Code terminal session:

```
/plugin install taxi-horse-desktop --marketplace Ganjinajae/taxi-horse-desktop
```

Answer `y` to add the marketplace, then pick a scope.

From a shell:

```
claude plugin install taxi-horse-desktop --marketplace Ganjinajae/taxi-horse-desktop
```

## How it behaves

- The horse gallops fast while Claude writes or thinks, and slower while a tool runs or Claude waits.
- Time and tokens start over with each message you send.
- Tokens are output tokens, subagents' included. While a response streams the number is an estimate (4 characters to a token); it is corrected to the real usage when that response ends.
- The desktop horse does not follow the reduced motion setting yet.

## Tuning

| Constant | File | Meaning |
| --- | --- | --- |
| `FAST_STRIDE`, `SLOW_STRIDE` | `hooks/register.tsx` | Seconds per stride on the desktop |
| `PITCH` | `hooks/svg.ts` | Size of one dot, in pixels |
| `LIT` | `hooks/svg.ts` | Color of the horse and the numbers |

## Credits

- Original mod: [felix980131/taxi-horse](https://github.com/felix980131/taxi-horse), MIT License.
- The terminal horse's frames are the original's, traced from Eadweard Muybridge's 1887 race horse photographs (public domain).

## License

MIT. See [LICENSE](LICENSE), which keeps the original author's copyright notice.
