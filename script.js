const form = document.getElementById('cgaForm');
const resultCard = document.getElementById('resultCard');

function toNum(id) {
  return Number(document.getElementById(id).value);
}

function calculateRisk(data) {
  const score = getScoreDetails(data).reduce((sum, item) => sum + item.points, 0);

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

const fields = ['age', 'comorbidity', 'medication', 'falls', 'weightLoss', 'cognition', 'adl'];
const printButton = document.getElementById('printButton');
const printSheet = document.getElementById('printSheet');
const exampleStatus = document.getElementById('exampleStatus');
const disclaimer = '本工具仅用于教学演示。评分、风险阈值和建议均为未经临床验证的教学规则，不作为真实患者诊断、治疗或转诊依据，不替代标准化量表、完整CGA及医生判断。低风险不能排除老年综合征。';
const examples = {
  low: { label: '示例一：68岁，功能独立（虚构病例）', age: 68, comorbidity: 2, medication: 3, falls: 0, weightLoss: 0, cognition: 0, adl: 0 },
  medium: { label: '示例二：78岁，跌倒与多重用药（虚构病例）', age: 78, comorbidity: 3, medication: 6, falls: 1, weightLoss: 0, cognition: 0, adl: 0 },
  high: { label: '示例三：88岁，多维功能受损（虚构病例）', age: 88, comorbidity: 5, medication: 8, falls: 1, weightLoss: 1, cognition: 1, adl: 2 }
};
let activeExample = '';

function getScoreDetails(data) {
  return [
    { label: '年龄', value: `${data.age} 岁`, points: data.age >= 85 ? 3 : data.age >= 75 ? 2 : data.age >= 65 ? 1 : 0 },
    { label: '共病数量', value: `${data.comorbidity} 种`, points: data.comorbidity >= 5 ? 2 : data.comorbidity >= 3 ? 1 : 0 },
    { label: '长期用药数量', value: `${data.medication} 种`, points: data.medication >= 8 ? 2 : data.medication >= 5 ? 1 : 0 },
    { label: '近一年跌倒史', value: data.falls ? '有' : '无', points: data.falls * 2 },
    { label: '近期体重下降（例如3–6月内≥5%）', value: data.weightLoss ? '有' : '无', points: data.weightLoss * 2 },
    { label: '认知问题', value: data.cognition ? '有' : '无', points: data.cognition * 2 },
    { label: 'ADL受损', value: ['无受损', '轻度受损', '中–重度受损'][data.adl], points: data.adl * 2 }
  ];
}

function inputTable(data) {
  return `<table><caption>输入信息与分项教学评分</caption>
    <thead><tr><th scope="col">评估项目</th><th scope="col">输入信息</th><th scope="col">教学分值</th></tr></thead>
    <tbody>${getScoreDetails(data).map(item => `<tr><th scope="row">${item.label}</th><td>${item.value}</td><td>${item.points} 分</td></tr>`).join('')}</tbody></table>`;
}

function renderResult(result, data) {
  const content = `
    <div class="badge ${result.className}">教学风险分层：${result.level}</div>
    <p><strong>教学评分：</strong>${result.score} / 17 分</p>
    <p class="helper">教学阈值：低风险＜6分；中风险6–10分；高风险≥11分。非标准临床量表。</p>
    ${inputTable(data)}
    <h3>下一步建议（教学情境）</h3>
    <ul>${result.advice.map(item => `<li>${item}</li>`).join('')}</ul>
    <p class="disclaimer"><strong>醒目免责声明：${disclaimer}</strong></p>`;
  resultCard.innerHTML = `<h2>风险分层结果</h2>${content}`;
  printSheet.innerHTML = `<h2>老年综合评估（CGA）初筛教学单</h2>
    <p>生成时间：${new Date().toLocaleString('zh-CN', { hour12: false })}</p>
    <p>病例来源：${activeExample || '手动输入 / 修改后的教学练习'}</p>${content}`;
  printButton.disabled = false;
}

function clearResult(message = '请先填写患者信息并点击“生成初筛结果”。') {
  resultCard.innerHTML = `<h2>风险分层结果</h2><p class="placeholder">${message}</p>`;
  printSheet.innerHTML = `<h2>老年综合评估（CGA）初筛教学单</h2>
    <p>尚无有效结果。请完整填写输入并生成结果后再打印。</p>
    <p class="disclaimer"><strong>${disclaimer}</strong></p>`;
  printButton.disabled = true;
}

function generateResult(showValidation = false) {
  if (!form.checkValidity()) {
    clearResult('请完整填写所有字段，年龄与数量须为规定范围内的整数。');
    if (showValidation) form.reportValidity();
    return false;
  }
  const data = Object.fromEntries(fields.map(id => [id, toNum(id)]));
  renderResult(calculateRisk(data), data);
  return true;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  generateResult(true);
});

form.addEventListener('reset', () => {
  activeExample = '';
  exampleStatus.textContent = '';
  clearResult();
});

function invalidateResult() {
  activeExample = '';
  exampleStatus.textContent = '输入已修改，请重新生成结果。';
  clearResult('输入已修改，旧结果已失效。请重新生成结果后打印。');
}
form.addEventListener('input', invalidateResult);
form.addEventListener('change', invalidateResult);

document.querySelectorAll('[data-example]').forEach(button => {
  button.addEventListener('click', () => {
    const example = examples[button.dataset.example];
    fields.forEach(id => { document.getElementById(id).value = example[id]; });
    activeExample = example.label;
    exampleStatus.textContent = `${example.label}已填充，并已生成教学结果。`;
    generateResult();
  });
});

printButton.addEventListener('click', () => {
  if (generateResult(true)) window.print();
});
// 浏览器菜单 / Ctrl+P 也使用当前输入，防止打印旧结果。
window.addEventListener('beforeprint', () => generateResult());
