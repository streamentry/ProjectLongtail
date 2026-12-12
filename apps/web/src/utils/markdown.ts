import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMdx from 'remark-mdx';
import remarkStringify from 'remark-stringify';
import type { Root, RootContent } from 'mdast';

type Node = { type: string; name?: string; children?: Node[] };
// Parse MDX as an AST so imports, expressions, and component attributes are never
// exposed as research prose. Fenced code remains an ordinary Markdown code node.
export function cleanMarkdown(body: string) {
  const processor = unified().use(remarkParse).use(remarkMdx).use(remarkStringify);
  const tree = processor.parse(body) as Root;
  function clean(nodes: Node[]): Node[] {
    return nodes.flatMap((node) => {
      if (['mdxjsEsm', 'mdxFlowExpression', 'mdxTextExpression', 'html'].includes(node.type)) return [];
      if (['script', 'style'].includes(node.name?.toLowerCase() ?? '')) return [];
      if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') return clean(node.children ?? []);
      if (node.children) node.children = clean(node.children);
      return [node];
    });
  }
  tree.children = clean(tree.children as Node[]) as RootContent[];
  return String(processor.stringify(tree)).trim();
}
