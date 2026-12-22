// 이 파일은 학생이 같은 프로젝트에서 이어서 구현합니다.
// 제공 UI를 받은 것만으로 단계 완료를 인정하지 않습니다.
export function createStudentView() {
  return {
    renderIdentity({ me, devices, sessions } = {}) {
      // 호출마다 새 DOM을 반환하여 이전 사용자 정보가 남지 않게 합니다.
      const root = document.createElement('section');
      const deviceStatus = { compliant: '보안 기준 충족', noncompliant: '보안 기준 미충족', unknown: '확인 불가' };
      const sessionStatus = { active: '활성', expired: '만료', revoked: '철회됨', unknown: '확인 불가' };
      const value = (v) => v === undefined || v === null || v === '' ? '확인 불가' : String(v);
      const line = (parent, text) => {
        const p = document.createElement('p');
        p.textContent = text;
        parent.append(p);
      };
      const device = (parent, d) => line(parent, '기기: ' + value(d?.label) + ' / ID: ' + value(d?.id) + ' / 상태: ' + (deviceStatus[d?.status] ?? '확인 불가'));
      const session = (parent, s) => line(parent, '세션 ID: ' + value(s?.id) + ' / 상태: ' + (sessionStatus[s?.status] ?? '확인 불가'));
      for (const [title, resource, render] of [
        ['현재 계정', me, (box, data) => {
          line(box, '사용자: ' + value(data?.user?.label) + ' / ID: ' + value(data?.user?.id));
          device(box, data?.device);
          session(box, data?.session);
        }],
        ['기기 목록', devices, (box, data) => {
          if (!Array.isArray(data)) return line(box, '확인 불가');
          if (!data.length) line(box, '등록된 기기 없음');
          for (const item of data) device(box, item);
        }],
        ['세션 목록', sessions, (box, data) => {
          if (!Array.isArray(data)) return line(box, '확인 불가');
          if (!data.length) line(box, '등록된 세션 없음');
          for (const item of data) session(box, item);
        }],
      ]) {
        const box = document.createElement('section');
        const heading = document.createElement('h3');
        heading.textContent = title;
        box.append(heading);
        root.append(box);
        const modes = { demo: '예제 자료', disconnected: '연결 없음', unknown: '확인 불가' };
        if (resource?.mode !== 'connected') line(box, modes[resource?.mode] ?? '확인 불가');
        if (resource?.status === 'loading') line(box, '불러오는 중');
        else if (resource?.status === 'error') line(box, '연결 실패: ' + value(resource.error?.message));
        else if (resource?.status === 'ok') render(box, resource.data);
        else line(box, '확인 불가');
      }
      return root;
    },
    renderDecision() { return '학생 구현 대기: 서버의 판정과 이유를 연결하세요.'; },
    renderEvents() { return '학생 구현 대기: 본인 접속·XDR 기록을 연결하세요.'; },
    renderStatus() { return '학생 구현 대기: 기기·세션·알림과 연결 점검 상태를 구분하세요.'; },
    renderVulnerabilities() { return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.'; },
    renderAiConnection() { return '학생 구현 대기: 모델 응답 점검과 실제 사건 설명을 구분하고 AI 오류·취소·수동 복구를 안내하세요.'; },
    renderExplanation() { return '학생 구현 대기: 선택한 사건의 근거·규칙·현재 상태와 AI 설명을 연결하세요. 제안은 자동 실행하지 않습니다.'; },
    renderAction() { return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.'; },
  };
}
