const form = document.getElementById('cgaForm');
const resultCard = document.getElementById('resultCard');

function toNum(id) {
  return Number(document.getElementById(id).value);
}

function calculateRisk(data) {
  let score = 0;

  if (data.age >= 85) score += 3;
  else if (data.age >= 75) score += 2;
  else if (data.age >= 65) score += 1;

  if (data.comorbidity >= 5) score += 2;
  else if (data.comorbidity >= 3) score += 1;

  if (data.medication >= 8) score += 2;
  else if (data.medication >= 5) score += 1;

  score += data.falls * 2;
  score += data.weightLoss * 2;
  score += data.cognition * 2;
  score += data.adl * 2;

  if (score >= 11) {
    return {
      level: '高风险',
      className: 'high',
      advice: [
        '建议尽快转入完整CGA流程（躯体、心理、功能、社会支持多维评估）。',
        '优先进行跌倒风险、营养不良、谵妄/痴呆及多重用药风险排查。',
        '建议上级医生/多学科团队共同制定个体化干预计划并密切随访。'
      ],
      score
    };
  }

  if (score >= 6) {
    return {
      level: '中风险',
      className: 'medium',
      advice: [
        '建议在门诊或病房内进行简化版CGA量表评估。',
        '重点复核用药适宜性、认知与ADL变化趋势。',
        '1-3个月内复评，若新增功能下降应升级为完整CGA。'
      ],
      score
    };
  }

  return {
    level: '低风险',
    className: 'low',
    advice: [
      '继续常规健康管理与慢病随访。',
      '建议进行生活方式干预和跌倒预防宣教。',
      '6-12个月后或出现新症状时再次初筛。'
    ],
    score
  };
}

function renderResult(result) {
  const list = result.advice.map((item) => `<li>${item}</li>`).join('');
  resultCard.innerHTML = `
    <h2>风险分层结果</h2>
    <div class="badge ${result.className}">${result.level}</div>
    <p><strong>教学评分：</strong>${result.score} 分（用于教学演示，不代表临床诊断分值）</p>
    <h3>下一步建议</h3>
    <ul>${list}</ul>
  `;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!form.checkValidity()) {
    resultCard.innerHTML = '<h2>风险分层结果</h2><p class="placeholder">请完整填写所有字段后再提交。</p>';
    return;
  }

  const data = {
    age: toNum('age'),
    comorbidity: toNum('comorbidity'),
    medication: toNum('medication'),
    falls: toNum('falls'),
    weightLoss: toNum('weightLoss'),
    cognition: toNum('cognition'),
    adl: toNum('adl')
  };

  renderResult(calculateRisk(data));
});

form.addEventListener('reset', () => {
  resultCard.innerHTML = '<h2>风险分层结果</h2><p class="placeholder">请先填写患者信息并点击“生成初筛结果”。</p>';
});
