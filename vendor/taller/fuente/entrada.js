/* Taller y Notas de OperatorlZ: junta CodeMirror 6 (editor) y marked-hbfm (Markdown de Homebrewery). Todo con licencia MIT. */
import {hbfm} from 'marked-hbfm';
import dice from './node_modules/marked-hbfm/src/diceFont.js';
import gi from './node_modules/marked-hbfm/src/gameIcons.js';
import fa from './node_modules/marked-hbfm/src/fontAwesome.js';
import {EditorView,keymap,lineNumbers,Decoration,ViewPlugin,WidgetType,highlightActiveLine,highlightActiveLineGutter,hoverTooltip,highlightSpecialChars,drawSelection,dropCursor,rectangularSelection,crosshairCursor} from '@codemirror/view';
import {EditorState,EditorSelection,Compartment,RangeSetBuilder,Prec,Transaction,StateField,StateEffect} from '@codemirror/state';
import {markdown,markdownLanguage} from '@codemirror/lang-markdown';
import {css} from '@codemirror/lang-css';
import {foldService,foldAll,unfoldAll,HighlightStyle,syntaxHighlighting,foldable,foldEffect,foldGutter,indentOnInput,bracketMatching,foldKeymap} from '@codemirror/language';
import {undo,redo,undoDepth,redoDepth,deleteLine,indentMore,indentLess,history,historyKeymap,defaultKeymap} from '@codemirror/commands';
import {closeBrackets,autocompletion,startCompletion,closeBracketsKeymap,completionKeymap} from '@codemirror/autocomplete';
import {openSearchPanel,searchKeymap,highlightSelectionMatches} from '@codemirror/search';
import {tags} from '@lezer/highlight';
/* Para la sección Notas */
import {Marked} from 'marked';
import DOMPurify from 'dompurify';
import * as yamlLib from 'js-yaml';
import {unzip} from 'fflate';
const yaml={load:yamlLib.load,dump:yamlLib.dump,CORE_SCHEMA:yamlLib.CORE_SCHEMA};
const frases={Find:'Buscar',Replace:'Reemplazar',next:'siguiente',previous:'anterior',all:'todos','match case':'mayúsculas','by word':'palabra entera',replace:'reemplazar','replace all':'reemplazar todo',close:'cerrar','current match':'coincidencia actual','on line':'en la línea','replaced match on line $':'reemplazado en la línea $','replaced $ matches':'$ reemplazos',regexp:'expresión regular',Completions:'Sugerencias','Fold line':'Plegar','Unfold line':'Desplegar','folded code':'texto plegado',unfold:'desplegar'};
const setup=()=>[highlightSpecialChars(),history(),foldGutter(),drawSelection(),dropCursor(),EditorState.allowMultipleSelections.of(true),EditorState.phrases.of(frases),indentOnInput(),bracketMatching(),rectangularSelection(),crosshairCursor(),highlightSelectionMatches(),keymap.of([...closeBracketsKeymap,...defaultKeymap,...searchKeymap,...historyKeymap,...foldKeymap,...completionKeymap])];
window.TallerLib={startCompletion,Marked,DOMPurify,yaml,unzip,StateField,StateEffect,hb:hbfm,emojis:{...dice,...gi,...fa},hoverTooltip,setup,EditorView,keymap,lineNumbers,Decoration,ViewPlugin,WidgetType,highlightActiveLine,highlightActiveLineGutter,EditorState,EditorSelection,Compartment,RangeSetBuilder,Prec,Transaction,markdown,markdownLanguage,css,foldService,foldAll,unfoldAll,HighlightStyle,syntaxHighlighting,foldable,foldEffect,undo,redo,undoDepth,redoDepth,deleteLine,indentMore,indentLess,closeBrackets,autocompletion,openSearchPanel,tags};
