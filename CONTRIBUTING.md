# Build a corner of campus · 参与开发

English and Chinese are both welcome. If something looks wrong, [open an issue](https://github.com/zzz403/UofTA/issues/new/choose). A place code like `BETH`, the direction you were facing and a screenshot are often enough. For a proposed building, a link to a public reference photo is useful.

欢迎中英文交流。不会写代码也可以[提建议](https://github.com/zzz403/UofTA/issues/new/choose)。描述地点、朝向和希望看到的变化就很有帮助。请遮住截图中的姓名和个人信息，参考照片可以直接贴来源链接。

## First change · 第一次改动

1. [Fork UofTA](https://github.com/zzz403/UofTA/fork) into your own account. Clone **your fork** with the URL from its green Code button. Use Node.js 24.
2. From the project folder, make a short-lived branch and start the game.

```sh
git switch -c improve-campus-search
npm ci
npm run dev
```

3. Open [your local game at the statue](http://127.0.0.1:4179/uoft?lang=zh&place=BETH). Press **M** and search for “白求恩”. In [places.js](src/city/places.js), find the row starting with `'BETH'`. Try adding another useful search term to the **last string** in that row. Keep the existing ID so old links still work.
4. Stop the server with Ctrl+C and run `npm run dev` again. Reload, search for the new term and check that selecting the result takes you to the statue. You can experiment without submitting.
5. Once you have a change you want to share, stop the server and review your diff. For this example, use the following commands.

```sh
git diff
git add src/city/places.js
git commit -m "Make the Bethune statue easier to find on the map"
git push -u origin improve-campus-search
```

6. On GitHub select **Compare & pull request**. Target `zzz403/UofTA` → `main`. Include the place code, what changed and what you tried. For a visual change, include a before/after screenshot if you have one.

**中文速览**　先 Fork 到自己的账号，克隆自己的仓库，进入目录后运行上面第一组命令。例子是在 `src/city/places.js` 的 `BETH` 记录末尾添加搜索别名。保留编号，重启开发服务器，在本机游戏中按 M 验证。只提交相关文件，推送到自己的分支，然后向 `zzz403/UofTA` 的 `main` 发 Pull Request。如果只是改文字，也可以直接在 GitHub 点铅笔编辑并提交 PR。

## Where to work · 代码导航

| Feature | Start here | What to try |
| --- | --- | --- |
| Map search / 地图搜索 | [places.js](src/city/places.js), [atlas.js](src/city/atlas.js) | Test both languages and an existing shared link. |
| Campus stories / 校园故事 | [notes.js](src/city/notes.js), [source index](docs/field-guide.md) | Update the Chinese and English lines for the same ID. Add the source. |
| Buildings / 建筑 | [monuments.js](src/city/monuments.js), [geometry.js](src/city/geometry.js), [campus guide](CAMPUS.md) | Inspect the front, sides and rear. Walk through the nearest passage. |
| Garage and driving / 地库与驾驶 | [plan.js](src/city/landmark/plan.js), [chassis.js](src/city/landmark/chassis.js), [fleet.js](src/city/landmark/fleet.js) | Drive up the ramp, across grass and back. Check exits on both sides. |
| Controls / 操作 | [tour.js](src/tour.js), [touch.js](src/touch.js), [page.html](src/page.html) | Check keyboard, touch, pause and resume. |

## Checks · 验证

- `npm run dev` does a single web build and starts the local server. `npm run build:web` just builds. Both reuse the checked-in map and course data. The SQLite scores in `data/` stay on your machine.
- Prefer a focused test for a small change. For example, use `node --test test/free-drive.test.mjs` for vehicle clearance. A documentation correction can be checked by following the changed links.
- For the full suite, run `npm run build:web` and then `npm test`. The tests use a single worker at a time. Share what ran and any checks you skipped.
- If you change course geometry or rules, see [the map build notes](CAMPUS.md) and run `npm run build`. Changes to baked lawn geometry may require `npm run bake` with a C++17 compiler. Coordinate changes to race versions or scoring with the maintainer.
- 普通修改可复用现成地图。修改楼梯、门洞或通行边界时，参考[地图更新步骤](CAMPUS.md)同步碰撞数据。涉及赛道、计时或旧版成绩兼容时，请在 PR 中说明影响。

## What belongs in a PR · 提交范围

Keep each PR focused. Commit source files and relevant game data. Leave out build outputs, credentials, database files, player records, private photos and licensed recordings. Only submit work you can share and include sources and terms for new assets.

Original code contributions are under the project's [MIT license](LICENSE). Music and external materials have separate terms in [CREDITS.md](CREDITS.md). Merging a PR records your contribution on GitHub. The maintainer reviews and publishes game updates separately.

请保留素材来源与许可说明。不要提交密钥、玩家数据、录音或打包产物。原创代码贡献采用 MIT 许可，音乐和第三方素材单独标注。PR 合并后会保留贡献记录，线上更新由维护者另行发布。
