// 获取元素
const numInput = document.getElementById('num');
const stepDom = document.getElementById('step');
const resetBtn = document.getElementById('reset');
const autoBtn = document.getElementById('auto');
const tipDom = document.getElementById('tip');
const poles = document.querySelectorAll('.pole');

// 全局状态
let diskNum = 5;
let step = 0;
let selectPole = null; // 选中的柱子
let isAuto = false;    // 是否自动运行
let tower = [[], [], []]; // 三根柱子的圆盘

// 圆盘颜色
const colorList = ['#f56c6c','#e6a23c','#67c23a','#17a2b8','#409eff','#9c88ff','#ff7875','#73c0de'];

// 初始化游戏
function init() {
    diskNum = parseInt(numInput.value);
    step = 0;
    selectPole = null;
    isAuto = false;
    tower = [[], [], []];
    stepDom.innerText = 0;
    tipDom.innerText = '';
    tipDom.className = '';

    // 初始化圆盘，全部放入第一根柱子
    for(let i = diskNum; i >= 1; i--){
        tower[0].push(i);
    }
    render();
}

// 渲染页面圆盘
function render() {
    poles.forEach((pole, idx) => {
        pole.innerHTML = '';
        tower[idx].forEach(size => {
            const div = document.createElement('div');
            div.className = 'disk';
            div.style.width = 40 + size * 20 + 'px';
            div.style.backgroundColor = colorList[size - 1];
            if(selectPole === idx) div.classList.add('active');
            pole.appendChild(div);
        })
    })
}

// 移动圆盘逻辑
function move(from, to) {
    if(from === to) return false;
    const fromTop = tower[from][tower[from].length - 1];
    const toTop = tower[to][tower[to].length - 1];

    // 大圆盘不能放在小圆盘上
    if(toTop && fromTop > toTop) {
        tipDom.innerText = '错误：大圆盘不能叠在小圆盘上方！';
        setTimeout(()=> tipDom.innerText = '', 1500);
        return false;
    }

    // 执行移动
    tower[from].pop();
    tower[to].push(fromTop);
    step++;
    stepDom.innerText = step;
    render();

    // 判断是否通关
    if(tower[2].length === diskNum) {
        tipDom.innerText = '🎉 恭喜你，游戏通关！';
        tipDom.className = 'win';
    }
    return true;
}

// 柱子点击事件
poles.forEach((pole, idx) => {
    pole.addEventListener('click', () => {
        if(isAuto) return;
        // 未选中柱子 -> 选中当前柱子
        if(selectPole === null) {
            if(tower[idx].length === 0) return;
            selectPole = idx;
            render();
        } 
        // 已选中柱子 -> 尝试移动
        else {
            move(selectPole, idx);
            selectPole = null;
            render();
        }
    })
})

// 重置按钮
resetBtn.addEventListener('click', () => {
    if(isAuto) return;
    init();
})

// 修改圆盘数量
numInput.addEventListener('change', () => {
    if(isAuto) return;
    let val = parseInt(numInput.value);
    val = Math.max(3, Math.min(8, val));
    numInput.value = val;
    init();
})

// 延时函数
function sleep(ms) {
    return new Promise(res => setTimeout(res, ms));
}

// 汉诺塔递归自动移动
async function hanoi(n, a, b, c) {
    if(n === 0) return;
    await hanoi(n - 1, a, c, b);
    move(a, c);
    await sleep(800);
    await hanoi(n - 1, b, a, c);
}

// 自动演示按钮
autoBtn.addEventListener('click', async () => {
    if(isAuto) return;
    isAuto = true;
    autoBtn.disabled = true;
    resetBtn.disabled = true;
    numInput.disabled = true;
    selectPole = null;
    render();
    tipDom.innerText = '';

    await hanoi(diskNum, 0, 1, 2);

    isAuto = false;
    autoBtn.disabled = false;
    resetBtn.disabled = false;
    numInput.disabled = false;
})

// 页面加载初始化
window.onload = init;