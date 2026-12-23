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
    renderDecision({ status = 'idle', mode, data, error, appId } = {}) {
      const root = document.createElement('section');
      root.setAttribute('aria-live', 'polite');
      const line = (text) => {
        const p = document.createElement('p');
        p.textContent = text;
        root.append(p);
      };
      const value = (v) => v === undefined || v === null || v === '' ? '확인 불가' : String(v);
      const heading = document.createElement('h3');
      heading.textContent = '업무 앱 접근 판정';
      root.append(heading);
      line('앱 ID: ' + value(appId ?? data?.appId));
      if (mode !== 'connected') {
        const modes = { demo: '예제 자료 · 실제 계정의 판정이 아닙니다.', disconnected: '연결 없음', unknown: '연결 상태 확인 불가' };
        line(modes[mode] ?? '연결 상태 확인 불가');
      }
      if (status === 'idle') {
        line('요청 전: 앱을 골라 접속을 요청하세요.');
      } else if (status === 'loading') {
        line('판정 확인 중: 접근 요청 결과를 기다리고 있습니다.');
      } else if (status === 'error') {
        line('요청 실패: ' + value(error?.message));
        line('요청 실패는 접근 거부 판정이 아닙니다. 접근 판정을 확인할 수 없습니다.');
      } else if (status === 'ok') {
        const decision = data?.decision;
        const labels = new Map([
          ['allow', '접근 허용(allow)'],
          ['deny', '접근 거부(deny)'],
          ['challenge', '추가 인증 또는 확인 필요(challenge)'],
          ['unknown', '판정 확인 불가(unknown)'],
        ]);
        line(labels.get(decision) ?? '판정 확인 불가(unknown)');
        if (!labels.has(decision)) line('수신한 판정 코드: ' + value(decision));
        line('판정 이유: ' + value(data?.reason));
        line('판정 시각: ' + value(data?.checkedAt));
        if (decision === 'allow') line('정책상 접근 허용이며 실제 앱 접속 성공을 보장하지 않습니다.');
        else if (decision === 'challenge') line('이 앱은 추가 인증 또는 확인 절차를 대신 수행하지 않습니다.');
        else if (decision !== 'deny') line('접근 허용 여부를 확인할 수 없습니다.');
      } else {
        line('요청 상태 확인 불가: 접근 판정을 확인할 수 없습니다.');
      }
      return root;
    },
    renderEvents() { return '학생 구현 대기: 본인 접속·XDR 기록을 연결하세요.'; },
    renderStatus() { return '학생 구현 대기: 기기·세션·알림과 연결 점검 상태를 구분하세요.'; },
    renderVulnerabilities() { return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.'; },
    renderAiConnection() { return '학생 구현 대기: 모델 응답 점검과 실제 사건 설명을 구분하고 AI 오류·취소·수동 복구를 안내하세요.'; },
    renderExplanation() { return '학생 구현 대기: 선택한 사건의 근거·규칙·현재 상태와 AI 설명을 연결하세요. 제안은 자동 실행하지 않습니다.'; },
    renderAction() { return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.'; },
  };
}
