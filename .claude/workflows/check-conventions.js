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

const results = await pipeline(found.files, file =>
  agent(
    [
      `${file}을 읽고 아래 규칙 위반만 찾아 보고하세요. 파일을 수정하지 마세요.`,
      '- 인라인 style= 사용 (className만 허용)',
      '- asChild 사용 (링크 버튼은 buttonVariants 사용)',
      '- any / as any 사용',
      '- props를 interface로 선언하지 않음 (props가 없는 컴포넌트는 위반 아님)',
      '- CSS @keyframes 또는 animate-* 사용 (모션은 motion/react). 이미 있던 코드(git에 커밋된 코드)는 위반이 아니므로 violations에 넣지 않기',
      '- 상위 상대경로(../../) import (@/ 별칭 사용)',
      '실제 위반만 violations에 "줄 번호: 이유" 한 줄씩 넣고, 위반이 없으면 빈 배열로 답하세요. 위반이 아닌 항목은 적지 마세요.',
    ].join('\n'),
    {
      label: file,
      schema: {
        type: 'object',
        required: ['violations'],
        properties: { violations: { type: 'array', items: { type: 'string' } } },
      },
    },
  ).then(report => ({ file, report })),
)

// 에이전트가 실패하거나 건너뛰면 report가 null로 온다. "위반 없음"으로 착각하지 않도록 따로 센다
const hasReport = r => r && r.report && Array.isArray(r.report.violations)
const reported = results.filter(hasReport)
// pipeline이 실패 항목을 null로 주든 빼든 집계가 어긋나지 않도록 입력 파일 수에서 역산한다
const failedCount = found.files.length - reported.length
const failed = results.filter(r => r && !hasReport(r)).map(r => r.file)

// 자유 텍스트 대신 스키마로 받으므로 문자열 판정이 필요 없다. 어느 파일의 보고인지 알 수 있도록 파일 경로와 함께 돌려준다
const violations = results
  .filter(r => hasReport(r) && r.report.violations.length > 0)
  .map(r => ({ file: r.file, violations: r.report.violations }))

return {
  target,
  checked: reported.length,
  failedCount,
  failed,
  violations,
}
