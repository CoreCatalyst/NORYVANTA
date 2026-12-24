"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// Renders Markdown safely without allowing raw HTML tags.
export function SafeMarkdown({ content }: { content: string }) {
  return (
    <div className="prose-noryvanta max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          a: ({ href, children }) => {
            const safe =
              href &&
              (href.startsWith("https://") ||
                href.startsWith("http://") ||
                href.startsWith("/") ||
                href.startsWith("#"));
            if (!safe) return <span>{children}</span>;
            const external = href.startsWith("http");
            return (
              <a
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
