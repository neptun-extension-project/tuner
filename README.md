## nep-(fine)-tuner

A userscript for _fine-tuning_ your _nep-tune_.

[Click here to install.](https://github.com/neptun-extension-project/tuner/releases/latest/download/tuner.user.js)

## Modules

You can press F1 to open the options menu where you can enable modules. The same menu should also be available from your userscript manager extension.

### Compact Mode

Gets rid of excessive padding on table cells.

### Ranking Highlight

During ranked subject registration this module highlights the course in red or green depending on whether you are expected to be accepted onto the course based on the current rankings.

### Row Maxxer

Fetch 2x as many rows as the client would normally. (This is actually a bit buggy, due to the unorthodox way that neptun does paging).

### Additional Terms

Adds the preceding 10 terms to the term selector of the subject registration screen. This allows you the view which subjects were available in previous terms (semesters).

### ELTE Timetable

When empty the timetable information of courses will be filled in by this module based on data fetched from [tanrend.elte.hu](https://tanrend.elte.hu/). It also adds this data to the timetable planner, but when used on that screen some data will be missing (such as current student count etc.)

## LICENSE

The project is currently licensed under [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.txt).

You may use this software only at your own risk and in accordance with the terms of the license.

The userscript has only been tested on Firefox with Tampermonkey.

Building the userscript is fully deterministic thanks to Nix. You can verify that the code you run on your machine is actually the output from the source code found in this repository.
