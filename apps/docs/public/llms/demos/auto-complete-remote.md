# AutoComplete 联想输入 · 远程检索与防抖（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/auto-complete/demos/remote.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

filter 置 false 后候选项完全由外部决定：onSearch 防抖 300ms 再「请求」一次，检索期间给出加载态。

## 完整源码

```tsx
import { AutoComplete, type AutoCompleteOption } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '远程检索与防抖',
  description:
    'filter 置 false 后候选项完全由外部决定：onSearch 防抖 300ms 再「请求」一次，检索期间给出加载态。',
};

const POOL: AutoCompleteOption[] = [
  { value: 'sjz', label: '石家庄' },
  { value: 'hd', label: '邯郸' },
  { value: 'ts', label: '唐山' },
  { value: 'bd', label: '保定' },
  { value: 'cd', label: '承德' },
  { value: 'zjk', label: '张家口' },
];

export default function AutoCompleteRemoteDemo() {
  const [text, setText] = createSignal('');
  const [hits, setHits] = createSignal<AutoCompleteOption[]>(POOL);
  const [loading, setLoading] = createSignal(false);
  const [queries, setQueries] = createSignal<string[]>([]);

  // 模拟接口：只有这里出现异步。组件本身不发请求、不写 fetch。
  const search = (keyword: string): void => {
    setQueries((prev) => [...prev, keyword]);
    setLoading(true);
    setTimeout(() => {
      setHits(
        keyword === '' ? POOL : POOL.filter((item) => (item.label ?? item.value).includes(keyword)),
      );
      setLoading(false);
    }, 400);
  };

  return (
    <DemoSection title="远程检索">
      <AutoComplete
        options={hits()}
        filter={false}
        loading={loading()}
        value={text()}
        onChange={setText}
        onSearch={search}
        placeholder="输入关键词"
        aria-label="远程检索城市"
      />
      <p data-testid="auto-complete-remote-queries">检索次数：{queries().length}</p>
    </DemoSection>
  );
}
```

## 相关页面

- [AutoComplete 联想输入 API](../exports/auto-complete.md)
- [设计 Token](../design/tokens.md)
