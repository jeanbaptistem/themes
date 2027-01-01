import { mix, type Hex } from "../color.ts";
import { chrome, type Theme } from "../theme.ts";
import { DESCRIPTION, json, license, type App } from "./app.ts";

const alpha = (hex: Hex, percent: number): string => `${hex}${Math.round(percent * 2.55).toString(16).padStart(2, "0")}`;
const CLEAR = "#00000000";

/** Workbench colors, grouped by value: one color, then every key that takes it. */
function workbench(t: Theme): Record<string, string> {
  const { surface: s, text: x, ansi: a, tint } = t;
  const [accent, second] = [a[t.accent], a[t.second]];
  const onHue = a.black;
  const wash = (percent: number): string => alpha(x.strong, percent);
  const orange = mix(a.red, a.yellow, 0.5);
  // Behind code, as strong as 4:1 for comments allows. Light comments start at 5.1:1 on the page, so light takes less.
  const behindCode = t.appearance === "dark"
    ? { selection: 20, found: alpha(a.yellow, 16), otherFound: alpha(a.yellow, 10), diffLine: 8, diffWord: 12 }
    : { selection: 15, found: alpha(s.match, 70), otherFound: alpha(s.match, 50), diffLine: 5, diffWord: 8 };
  const selection = mix(s.base, accent, behindCode.selection / 100);
  const groups: readonly (readonly [color: string, keys: string])[] = [
    // Surfaces: sunken chrome, page, raised inputs, overlay menus. The terminal sits on the page, where its colors were tuned.
    [s.base, `editor.background editorGutter.background minimap.background editorGroupHeader.noTabsBackground tab.activeBackground
      tab.unfocusedActiveBackground tab.hoverBackground panel.background terminal.background terminalCursor.background breadcrumb.background
      editorStickyScroll.background`],
    [chrome(t), `sideBar.background activityBar.background titleBar.activeBackground titleBar.inactiveBackground tab.inactiveBackground
      tab.unfocusedInactiveBackground editorGroupHeader.tabsBackground quickInputTitle.background peekViewTitle.background
      notificationCenterHeader.background editorHoverWidget.statusBarBackground textCodeBlock.background textBlockQuote.background notebook.cellEditorBackground
      walkThrough.embeddedEditorBackground debugToolBar.background`],
    [s.raised, `statusBar.background statusBar.noFolderBackground input.background checkbox.background settings.textInputBackground
      settings.numberInputBackground settings.checkboxBackground settings.dropdownBackground dropdown.background commandCenter.background
      peekViewEditor.background peekViewEditorGutter.background peekViewResult.background keybindingLabel.background
      welcomePage.tileBackground editorStickyScrollHover.background button.secondaryBackground`],
    [s.overlay, `editorWidget.background editorSuggestWidget.background editorHoverWidget.background menu.background quickInput.background
      notifications.background dropdown.listBackground breadcrumbPicker.background editorMarkerNavigation.background banner.background
      welcomePage.tileHoverBackground button.secondaryHoverBackground`],
    [s.selection, `list.activeSelectionBackground list.focusBackground editorSuggestWidget.selectedBackground menu.selectionBackground
      quickInputList.focusBackground peekViewResult.selectionBackground statusBarItem.prominentBackground`],
    [selection, `editor.selectionBackground terminal.selectionBackground`],
    [alpha(selection, 60), `editor.inactiveSelectionBackground terminal.inactiveSelectionBackground selection.background`],
    [s.line, `sideBar.border activityBar.border titleBar.border tab.border editorGroup.border panel.border statusBar.border input.border
      dropdown.border sideBarSectionHeader.border menu.separatorBackground pickerGroup.border notifications.border keybindingLabel.border
      keybindingLabel.bottomBorder commandCenter.border settings.textInputBorder settings.numberInputBorder settings.dropdownBorder
      notebook.cellBorderColor panelInput.border panelSection.border terminal.border tree.indentGuidesStroke tree.tableColumnsBorder
      editorRuler.foreground editorIndentGuide.background1 textSeparator.foreground button.border editorGroupHeader.border`],
    [s.edge, `widget.border editorWidget.border editorSuggestWidget.border editorHoverWidget.border menu.border checkbox.border
      settings.checkboxBorder textBlockQuote.border editorIndentGuide.activeBackground1 tab.unfocusedActiveBorderTop
      editorBracketMatch.border tab.lastPinnedBorder editorOverviewRuler.selectionHighlightForeground
      editorOverviewRuler.wordHighlightForeground editorOverviewRuler.bracketMatchForeground`],
    [alpha(s.edge, 45), `scrollbarSlider.background minimapSlider.background diffEditor.diagonalFill`],
    [alpha(s.edge, 65), `scrollbarSlider.hoverBackground minimapSlider.hoverBackground`],
    [alpha(s.edge, 85), `scrollbarSlider.activeBackground minimapSlider.activeBackground`],
    [CLEAR, `scrollbar.shadow editor.lineHighlightBorder editorOverviewRuler.border editorGroupHeader.tabsBorder tab.activeBorder
      sideBarSectionHeader.background`],
    [wash(5), `editor.lineHighlightBackground editor.foldBackground merge.commonContentBackground editor.rangeHighlightBackground editorInlayHint.background`],
    [wash(7), `list.hoverBackground toolbar.hoverBackground menubar.selectionBackground statusBarItem.hoverBackground
      list.inactiveSelectionBackground notebook.selectedCellBackground`],
    [wash(12), `toolbar.activeBackground statusBarItem.activeBackground editor.wordHighlightBackground editor.selectionHighlightBackground
      editor.hoverHighlightBackground editorBracketMatch.background terminal.hoverHighlightBackground merge.commonHeaderBackground minimap.selectionHighlight`],
    [wash(18), `editor.wordHighlightStrongBackground`],
    [t.appearance === "dark" ? "#00000066" : alpha(x.strong, 20), `widget.shadow`],
    ["#00000088", `editorUnnecessaryCode.opacity`],

    // Text
    [x.strong, `list.activeSelectionForeground list.focusForeground list.inactiveSelectionForeground tab.activeForeground
      menu.selectionForeground quickInputList.focusForeground peekViewResult.selectionForeground peekViewTitleLabel.foreground
      panelTitle.activeForeground settings.headerForeground statusBarItem.prominentForeground breadcrumb.focusForeground
      breadcrumb.activeSelectionForeground editorSuggestWidget.selectedForeground notificationCenterHeader.foreground`],
    [x.body, `foreground editor.foreground editorWidget.foreground editorSuggestWidget.foreground menu.foreground input.foreground
      dropdown.foreground checkbox.foreground quickInput.foreground notifications.foreground terminal.foreground list.hoverForeground
      tab.hoverForeground menubar.selectionForeground keybindingLabel.foreground banner.foreground charts.foreground
      peekViewResult.fileForeground button.secondaryForeground symbolIcon.variableForeground symbolIcon.fieldForeground
      symbolIcon.propertyForeground editorHoverWidget.foreground`],
    [x.muted, `descriptionForeground icon.foreground sideBar.foreground titleBar.activeForeground statusBar.foreground
      statusBar.noFolderForeground tab.inactiveForeground tab.unfocusedActiveForeground tab.unfocusedInactiveForeground
      activityBar.inactiveForeground panelTitle.inactiveForeground breadcrumb.foreground commandCenter.foreground
      editorLineNumber.activeForeground peekViewTitleDescription.foreground peekViewResult.lineForeground editorCodeLens.foreground
      editorInlayHint.foreground debugConsole.sourceForeground testing.iconSkipped testing.iconUnset charts.lines titleBar.inactiveForeground`],
    [x.soft, `sideBarTitle.foreground sideBarSectionHeader.foreground pickerGroup.foreground`],
    [x.faint, `disabledForeground editorLineNumber.foreground input.placeholderForeground editorGhostText.foreground
      list.deemphasizedForeground gitDecoration.ignoredResourceForeground editorHint.foreground`],
    [alpha(x.faint, 45), `editorWhitespace.foreground`],

    // Accent: focus, cursor, current item
    [accent, `focusBorder sash.hoverBorder editorCursor.foreground terminalCursor.foreground activityBar.activeBorder activityBar.foreground
      tab.activeBorderTop panelTitle.activeBorder terminal.tab.activeBorder progressBar.background badge.background
      activityBarBadge.background button.background list.focusOutline inputOption.activeBorder notebook.focusedCellBorder
      peekView.border statusBarItem.remoteBackground extensionButton.prominentBackground extensionBadge.remoteBackground
      list.highlightForeground list.focusHighlightForeground editorSuggestWidget.highlightForeground
      editorSuggestWidget.focusHighlightForeground settings.modifiedItemIndicator`],
    [mix(accent, x.strong, 0.18), `button.hoverBackground extensionButton.prominentHoverBackground`],
    [alpha(accent, 22), `inputOption.activeBackground editor.linkedEditingBackground editor.snippetTabstopHighlightBackground
      editorGroup.dropBackground`],
    [x.strong, `inputOption.activeForeground`],
    [onHue, `badge.foreground activityBarBadge.foreground button.foreground statusBarItem.remoteForeground
      extensionButton.prominentForeground extensionBadge.remoteForeground statusBar.debuggingForeground statusBarItem.errorForeground
      statusBarItem.warningForeground`],
    [second, `textLink.foreground textLink.activeForeground editorLink.activeForeground notificationLink.foreground`],

    // Search
    [behindCode.found, `editor.findMatchBackground terminal.findMatchBackground peekViewEditor.matchHighlightBackground
      peekViewResult.matchHighlightBackground`],
    [behindCode.otherFound, `editor.findMatchHighlightBackground terminal.findMatchHighlightBackground`],
    [alpha(s.match, 25), `editor.findRangeHighlightBackground`],
    [a.yellow, `editor.findMatchBorder terminal.findMatchBorder minimap.findMatchHighlight editorOverviewRuler.findMatchForeground`],

    // Meaning
    [a.red, `errorForeground editorError.foreground problemsErrorIcon.foreground editorGutter.deletedBackground
      minimapGutter.deletedBackground minimap.errorHighlight list.errorForeground list.invalidItemForeground
      statusBarItem.errorBackground inputValidation.errorBorder notificationsErrorIcon.foreground
      gitDecoration.deletedResourceForeground gitDecoration.stageDeletedResourceForeground
      editorBracketHighlight.unexpectedBracket.foreground debugIcon.breakpointForeground debugIcon.stopForeground
      debugConsole.errorForeground testing.iconFailed testing.iconErrored charts.red scmGraph.historyItemHoverDeletionsForeground
      editorOverviewRuler.errorForeground editorOverviewRuler.deletedForeground`],
    [a.yellow, `editorWarning.foreground problemsWarningIcon.foreground editorGutter.modifiedBackground
      minimapGutter.modifiedBackground minimap.warningHighlight list.warningForeground statusBarItem.warningBackground
      inputValidation.warningBorder notificationsWarningIcon.foreground gitDecoration.modifiedResourceForeground
      gitDecoration.stageModifiedResourceForeground tab.activeModifiedBorder tab.inactiveModifiedBorder debugIcon.pauseForeground
      debugConsole.warningForeground testing.iconQueued charts.yellow banner.iconForeground textPreformat.foreground
      editorOverviewRuler.warningForeground editorOverviewRuler.modifiedForeground`],
    [a.green, `editorGutter.addedBackground minimapGutter.addedBackground gitDecoration.addedResourceForeground
      gitDecoration.untrackedResourceForeground debugIcon.startForeground debugIcon.continueForeground testing.iconPassed charts.green
      scmGraph.historyItemHoverAdditionsForeground editorOverviewRuler.addedForeground`],
    [a.blue, `editorInfo.foreground problemsInfoIcon.foreground inputValidation.infoBorder notificationsInfoIcon.foreground
      gitDecoration.renamedResourceForeground debugConsole.infoForeground debugIcon.stepOverForeground debugIcon.stepIntoForeground
      debugIcon.stepOutForeground charts.blue editorOverviewRuler.infoForeground`],
    [a.magenta, `gitDecoration.submoduleResourceForeground charts.purple`],
    [orange, `gitDecoration.conflictingResourceForeground statusBar.debuggingBackground charts.orange`],
    [tint.red, `inputValidation.errorBackground`], [tint.yellow, `inputValidation.warningBackground`], [tint.blue, `inputValidation.infoBackground`],
    [alpha(a.green, behindCode.diffLine), `diffEditor.insertedLineBackground`], [alpha(a.green, behindCode.diffWord), `diffEditor.insertedTextBackground`],
    [alpha(a.red, behindCode.diffLine), `diffEditor.removedLineBackground`], [alpha(a.red, behindCode.diffWord), `diffEditor.removedTextBackground`],
    [alpha(a.green, 12), `merge.currentContentBackground`],
    [alpha(a.green, 20), `diffEditorGutter.insertedLineBackground editor.focusedStackFrameHighlightBackground`],
    [alpha(a.red, 20), `diffEditorGutter.removedLineBackground`],
    [alpha(a.yellow, 20), `editor.stackFrameHighlightBackground`],
    [alpha(a.green, 35), `merge.currentHeaderBackground`], [alpha(a.blue, 35), `merge.incomingHeaderBackground`],
    [alpha(a.blue, 12), `merge.incomingContentBackground`],

    // Symbols and brackets. Brackets stay quiet: only the innermost levels need telling apart.
    [a[t.syntax.function], `symbolIcon.functionForeground symbolIcon.methodForeground symbolIcon.constructorForeground`],
    [a[t.syntax.type], `symbolIcon.classForeground symbolIcon.interfaceForeground symbolIcon.structForeground symbolIcon.enumeratorForeground
      symbolIcon.typeParameterForeground symbolIcon.moduleForeground symbolIcon.namespaceForeground`],
    [a[t.syntax.keyword], `symbolIcon.keywordForeground`], [a[t.syntax.string], `symbolIcon.stringForeground`],
    [a[t.syntax.constant], `symbolIcon.constantForeground symbolIcon.enumeratorMemberForeground symbolIcon.numberForeground`],
    [x.muted, `editorBracketHighlight.foreground1 editorBracketHighlight.foreground4`],
    [a[t.syntax.constant], `editorBracketHighlight.foreground2 editorBracketHighlight.foreground5`],
    [a[t.syntax.string], `editorBracketHighlight.foreground3 editorBracketHighlight.foreground6`],
    [a.yellow, `scmGraph.foreground1`], [a.blue, `scmGraph.foreground2`], [a.magenta, `scmGraph.foreground3`],
    [a.cyan, `scmGraph.foreground4`], [a.green, `scmGraph.foreground5`],
  ];
  const colors = Object.fromEntries(groups.flatMap(([color, keys]) => keys.split(/\s+/).map((key) => [key, color])));
  const slots = Object.entries(a).map(([slot, hex]) => [`terminal.ansi${slot[0]!.toUpperCase()}${slot.slice(1)}`, hex]);
  return { ...colors, ...Object.fromEntries(slots) };
}

function tokenColors(t: Theme): object[] {
  const { ansi: a, text: x } = t;
  const role = (r: keyof Theme["syntax"]): Hex => a[t.syntax[r]];
  const rules: readonly (readonly [name: string, color: Hex, scopes: string, style?: string])[] = [
    ["Plain text", x.body, "source, variable, variable.other.readwrite, meta.definition.variable, variable.parameter, variable.other.property, variable.other.object.property, meta.object-literal.key, support.type.property-name"],
    ["Comment", x.faint, "comment, punctuation.definition.comment", "italic"],
    ["Keyword", role("keyword"), "keyword, keyword.control, storage, storage.type, storage.modifier, variable.language, entity.name.tag, punctuation.definition.tag, keyword.operator.new, keyword.operator.expression, keyword.operator.logical.python, punctuation.definition.template-expression, punctuation.section.embedded"],
    ["Operator and punctuation", x.muted, "keyword.operator, punctuation, meta.brace, punctuation.separator, punctuation.terminator, meta.delimiter, storage.type.function.arrow"],
    ["String", role("string"), "string, punctuation.definition.string"],
    ["Constant", role("constant"), "constant, constant.numeric, constant.language, constant.character.escape, support.constant, variable.other.constant, variable.other.enummember, string.regexp, entity.other.attribute-name, keyword.other.unit, variable.other.normal.shell"],
    ["Function", role("function"), "entity.name.function, support.function, meta.function-call entity.name.function, variable.function, entity.name.function.decorator, punctuation.decorator, punctuation.definition.decorator, meta.function.decorator.python, entity.other.attribute-name.class.css, entity.other.attribute-name.id.css"],
    ["Data key", role("function"), "support.type.property-name.json, support.type.property-name.json punctuation, entity.name.tag.yaml, support.type.property-name.toml, support.type.property-name.css, variable.other.key.toml"],
    ["Type", role("type"), "entity.name.type, entity.name.class, entity.other.inherited-class, support.type, support.class, support.type.primitive, support.type.builtin, storage.type.primitive, storage.type.built-in, entity.name.namespace, entity.name.type.module, entity.name.scope-resolution"],
    ["Heading", a[t.accent], "markup.heading, entity.name.section, markup.heading punctuation", "bold"],
    ["Bold", x.strong, "markup.bold", "bold"],
    ["Italic", x.body, "markup.italic", "italic"],
    ["Link", a[t.second], "string.other.link, markup.underline.link, constant.other.reference.link"],
    ["Inline code", a.yellow, "markup.inline.raw, markup.raw.inline"],
    ["Quote", x.muted, "markup.quote", "italic"],
    ["List marker", a[t.accent], "punctuation.definition.list.begin.markdown, beginning.punctuation.definition.list"],
    ["Added", a.green, "markup.inserted, punctuation.definition.inserted"],
    ["Removed", a.red, "markup.deleted, punctuation.definition.deleted"],
    ["Changed", a.yellow, "markup.changed"],
    ["Hunk", a.cyan, "meta.diff.range, punctuation.definition.range.diff"],
    ["Diff header", x.faint, "meta.diff.header, meta.diff.index"],
    ["Invalid", a.red, "invalid, invalid.illegal", "underline"],
  ];
  return rules.map(([name, foreground, scopes, fontStyle]) => ({
    name, scope: scopes.split(", "), settings: { foreground, ...(fontStyle ? { fontStyle } : {}) },
  }));
}

function semanticTokenColors(t: Theme): Record<string, Hex> {
  const role = (r: keyof Theme["syntax"]): Hex => t.ansi[t.syntax[r]];
  const all = (color: Hex, names: string): [string, Hex][] => names.split(" ").map((n) => [n, color]);
  return Object.fromEntries([
    ...all(t.text.body, "variable parameter property"),
    ...all(role("function"), "function method macro decorator"),
    ...all(role("type"), "type class interface enum struct typeParameter namespace typeAlias builtinType"),
    ...all(role("keyword"), "keyword selfKeyword"),
    ...all(role("constant"), "enumMember number boolean variable.readonly"),
    ...all(role("string"), "string"),
    ...all(t.text.muted, "operator"),
  ]);
}

const vscodeTheme = (t: Theme): string => json({
  $schema: "vscode://schemas/color-theme", name: t.name, type: t.appearance, semanticHighlighting: true,
  colors: workbench(t), tokenColors: tokenColors(t), semanticTokenColors: semanticTokenColors(t),
});

/** VS Code once resolved a label to the theme whose label is its prefix, so a dark theme with a light sibling says so. */
const label = (t: Theme, themes: readonly Theme[]): string =>
  t.appearance === "dark" && themes.some((o) => o !== t && o.name.startsWith(t.name)) ? `${t.name} Dark` : t.name;

const vscodeManifest = (themes: readonly Theme[], version: string): string => json({
  name: "themes", displayName: "Themes", description: DESCRIPTION,
  version, publisher: "jeanbaptistem", license: "MIT", repository: { type: "git", url: "https://github.com/jeanbaptistem/themes" },
  engines: { vscode: "^1.90.0" }, categories: ["Themes"],
  contributes: {
    themes: themes.map((t) => ({ label: label(t, themes), uiTheme: t.appearance === "dark" ? "vs-dark" : "vs", path: `./themes/${t.id}.json` })),
  },
});

export const app: App = {
  name: "VS Code",
  release: "vsix",
  files: (themes, version) => [
    { path: "package.json", content: vscodeManifest(themes, version) },
    license(),
    { path: "README.md", content: `# Themes\n\n${themes.map((t) => `- **${label(t, themes)}**: ${t.tagline}`).join("\n")}\n` },
    ...themes.map((t) => ({ path: `themes/${t.id}.json`, content: vscodeTheme(t) })),
  ],
};
