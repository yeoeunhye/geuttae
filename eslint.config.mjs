import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/** 폴더마다 불러와도 되는 곳을 정한다. 까닭은 docs/ARCHITECTURE.md에 있다. */
const only = (files, regex, message) => ({
  files,
  rules: {
    "no-restricted-imports": ["error", { patterns: [{ regex, message }] }],
  },
});

const layers = [
  only(
    ["src/backend/domain/**"],
    "^(?!\\./)",
    "domain은 규칙만 둔다. 다른 폴더나 라이브러리를 불러오지 않는다.",
  ),
  only(
    ["src/backend/application/**"],
    "^(?!\\./|server-only$|@/backend/domain/)",
    "application은 domain만 부른다. 바깥 연결은 ports.ts에 적고 bootstrap에서 끼운다.",
  ),
  only(
    ["src/backend/infrastructure/**"],
    "^@/(app|frontend|backend/(api|bootstrap))/",
    "infrastructure는 application의 ports와 domain만 안다.",
  ),
  only(
    ["src/backend/bootstrap/**"],
    "^@/(app|frontend|backend/api)/",
    "bootstrap은 서비스를 연결하기만 한다.",
  ),
  only(
    ["src/backend/api/**"],
    "^@/(app|frontend|backend/infrastructure)/",
    "api는 bootstrap에서 받은 서비스만 부른다.",
  ),
  only(
    ["src/frontend/**"],
    "^@/(app|backend/(application|infrastructure|bootstrap))/",
    "화면은 backend의 api와 domain만 부른다.",
  ),
  only(
    ["src/app/**"],
    "^@/backend/(?!api/)",
    "app에는 주소와 화면 연결만 둔다.",
  ),
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...layers,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
