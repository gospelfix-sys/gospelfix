export const meta = {
  name: 'check-conventions',
  description: '컴포넌트 파일이 프로젝트 컨벤션(인라인 style·asChild·any 금지 등)을 지키는지 읽기 전용으로 점검',
}

// args로 점검할 폴더를 넘긴다. 예: /check-conventions "src/components/reelsfactory"
// 생략하면 src/components 전체를 본다. 파일당 에이전트가 하나씩 돌아 비용이 크므로 폴더를 좁혀 쓴다.
// "수정하지 마세요"는 프롬프트 지시일 뿐 도구 권한으로 막는 것이 아니다. 결과는 보고만 믿고, 실제 수정은 직접 한다.
const target = typeof args === 'string' && args !== '' ? args : 'src/components'

const found = await agent(
  `${target} 아래의 .tsx 파일을 모두 나열해 주세요. 파일을 수정하지 마세요.`,
  {
    label: '파일 목록',
    schema: {
      type: 'object',
      required: ['files'],
      properties: { files: { type: 'array', items: { type: 'string' } } },
    },
  },
)

// 에이전트가 실패하거나 건너뛰면 null이 돌아오므로 먼저 걸러 낸다
if (!found || !Array.isArray(found.files) || found.files.length === 0) {
  return { target, checked: 0, message: '점검할 파일을 찾지 못했습니다.' }
}

const NO_VIOLATION = '위반 없음'

const results = await pipeline(found.files, file =>
  agent(
    [
      `${file}을 읽고 아래 규칙 위반만 찾아 보고하세요. 파일을 수정하지 마세요.`,
      '- 인라인 style= 사용 (className만 허용)',
      '- asChild 사용 (링크 버튼은 buttonVariants 사용)',
      '- any / as any 사용',
      '- props를 interface로 선언하지 않음',
      '- CSS @keyframes 또는 animate-* 사용 (모션은 motion/react). 이미 있던 코드면 위반이 아니라 "기존 코드"로 표시',
      '- 상위 상대경로(../../) import (@/ 별칭 사용)',
      `위반이 없으면 "${NO_VIOLATION}"이라고만 답하세요. 위반이 있으면 줄 번호와 이유를 한 줄씩 적으세요.`,
    ].join('\n'),
    { label: file },
  ).then(report => ({ file, report })),
)

// 어느 파일의 보고인지 알 수 있도록 파일 경로와 함께 돌려준다. 위반 없는 파일은 뺀다
const violations = results.filter(r => r && r.report && r.report.trim() !== NO_VIOLATION)

return { target, checked: found.files.length, violations }
