import test from 'node:test';
import assert from 'node:assert/strict';
import calendar from '../src/calendar.js';
import {getTimestampBySolar,getSolarByTimestamp,getSolarMonthDays} from '../src/module/solar.js';
import {getTimestampByLunar,getLeapMonth,getLunarYearDays} from '../src/module/lunar.js';
import {getTermDate,getTerm} from '../src/module/term.js';

test('春节日期', ()=>{
    const cases = [[2024,2,10],[2025,1,29],[2026,2,17],[2000,2,5],[1984,2,2]];
    for(const [y,m,d] of cases){
        const info = calendar.getDateBySolar(y,m,d);
        assert.equal(info.lMonth,1,`${y}春节农历月`);
        assert.equal(info.lDay,1,`${y}春节农历日`);
        assert.ok(info.festival.includes('春节'),`${y}春节节日`);
    }
});

test('农历公历互转往返一致', ()=>{
    for(const y of [1900,1950,2000,2020,2023,2025,2026,2100]){
        for(let m=1;m<=12;m++){
            for(const d of [1,15,28]){
                const ts = getTimestampByLunar(y,m,d);
                assert.notEqual(ts,null,`农历${y}-${m}-${d}应有效`);
                const info = calendar.getDateByTimestamp(ts);
                assert.equal(info.lYear,y);
                assert.equal(info.lMonth,m);
                assert.equal(info.lDay,d);
                assert.equal(info.isLeap,false);
                const back = calendar.getDateBySolar(info.sYear,info.sMonth,info.sDay);
                assert.equal(back.lYear,y);
                assert.equal(back.lMonth,m);
                assert.equal(back.lDay,d);
            }
        }
    }
});

test('闰月', ()=>{
    assert.equal(getLeapMonth(2023),2);
    assert.equal(getLeapMonth(2025),6);
    assert.equal(getLeapMonth(2020),4);
    assert.equal(getLeapMonth(2017),6);
    assert.equal(getLeapMonth(2026),0);
    for(const y of [2020,2023,2025]){
        const leap = getLeapMonth(y);
        const info = calendar.getDateByLunar(y,leap,1,true);
        assert.equal(info.isLeap,true,`${y}闰${leap}月初一`);
        assert.equal(info.lMonth,leap);
        assert.equal(info.lDay,1);
        assert.equal(info.lMonthZH,'闰'+['正','二','三','四','五','六','七','八','九','十','冬','腊'][leap-1]+'月');
        const back = calendar.getDateBySolar(info.sYear,info.sMonth,info.sDay);
        assert.equal(back.isLeap,true);
    }
    assert.equal(calendar.getDateByLunar(2025,7,1,true),null,'非闰月传闰月标志应无效');
});

test('农历年长度', ()=>{
    assert.equal(getLunarYearDays(2025),384);
    assert.equal(getLunarYearDays(2026),354);
});

test('除夕（腊月廿九与三十）', ()=>{
    assert.ok(calendar.getDateBySolar(2025,1,28).festival.includes('除夕'),'2025除夕（腊月廿九）');
    assert.ok(calendar.getDateBySolar(2024,2,9).festival.includes('除夕'),'2024除夕（腊月三十）');
});

test('节气日期', ()=>{
    assert.equal(getTerm(2024,4,4),'清明');
    assert.equal(getTerm(2025,4,4),'清明');
    assert.equal(getTerm(2026,4,5),'清明');
    assert.equal(getTerm(2024,12,21),'冬至');
    assert.equal(getTerm(2024,6,21),'夏至');
});

test('节气解码前导零回归（2085/2089/2093/2097）', ()=>{
    for(const y of [2085,2089,2093,2097]){
        const t = getTermDate(y);
        assert.equal(t.length,24,`${y}节气数据应为24项`);
        assert.ok(t.every((d,i)=>d>=[4,19,3,18,4,19,4,19,4,20,4,20,6,22,6,22,6,22,7,22,6,21,6,21][i]&&d<=[8,23,7,22,8,23,8,23,8,23,8,23,9,24,9,24,9,24,10,24,9,23,9,23][i]),`${y}节气日期应在合理范围`);
    }
    assert.equal(getTerm(2085,1,4),'小寒');
    assert.equal(getTerm(2085,1,19),'大寒');
    assert.equal(getTerm(2085,2,3),'立春');
    assert.equal(getTerm(2085,12,21),'冬至');
});

test('三伏与出伏', ()=>{
    const cases = [
        [2024,7,15,'初伏'],[2024,7,25,'中伏'],[2024,8,14,'末伏'],[2024,8,24,'出伏'],
        [2025,7,20,'初伏'],[2025,7,30,'中伏'],[2025,8,9,'末伏'],[2025,8,19,'出伏']
    ];
    for(const [y,m,d,name] of cases){
        assert.ok(calendar.getDateBySolar(y,m,d).festival.includes(name),`${y}-${m}-${d}应为${name}`);
    }
});

test('数九', ()=>{
    assert.ok(calendar.getDateBySolar(2024,12,21).festival.includes('一九'));
    assert.ok(calendar.getDateBySolar(2024,12,30).festival.includes('二九'));
    assert.ok(calendar.getDateBySolar(2025,1,8).festival.includes('三九'));
    assert.ok(!calendar.getDateBySolar(2025,1,9).festival.includes('三九'),'非九首日不应有数九');
    // 历史时区偏移回归：1900-12-22冬至，三九应为1901-01-09
    assert.ok(calendar.getDateBySolar(1901,1,9).festival.includes('三九'));
    // 2101年初仍可基于2100年冬至推算数九
    const dongzhi = getTimestampBySolar(2100,12,getTermDate(2100)[23]);
    const sanjiu = getSolarByTimestamp(dongzhi+18*86400000);
    assert.ok(calendar.getDateBySolar(sanjiu.sYear,sanjiu.sMonth,sanjiu.sDay).festival.includes('三九'));
});

test('寒食节与复活节', ()=>{
    assert.ok(calendar.getDateBySolar(2025,4,3).festival.includes('寒食节'));
    assert.ok(calendar.getDateBySolar(2024,3,31).festival.includes('复活节'));
    assert.ok(calendar.getDateBySolar(2025,4,20).festival.includes('复活节'));
});

test('干支与生肖', ()=>{
    assert.equal(calendar.getDateBySolar(2024,6,1).gzYearZH,'甲辰');
    assert.equal(calendar.getDateBySolar(1984,6,1).gzYearZH,'甲子');
    assert.equal(calendar.getDateBySolar(2026,12,10).gzMonthZH,'庚子');
    assert.equal(calendar.getDateBySolar(2026,12,10).gzDayZH,'戊午');
    assert.equal(calendar.getDateBySolar(2024,6,1).animal,'龙');
    assert.equal(calendar.getDateBySolar(2026,6,1).animal,'马');
    assert.equal(calendar.getDateBySolar(2026,1,1).animal,'蛇','春节前仍属上一农历年');
});

test('星座与星期', ()=>{
    assert.equal(calendar.getDateBySolar(2026,12,10).zodiac,'射手座');
    assert.equal(calendar.getDateBySolar(2026,12,10).week,4);
    assert.equal(calendar.getDateBySolar(2026,12,10).weekZH,'星期四');
});

test('有效范围边界', ()=>{
    const first = calendar.getDateBySolar(1900,1,31);
    assert.equal(first.lYear,1900);
    assert.equal(first.lMonth,1);
    assert.equal(first.lDay,1);
    assert.equal(calendar.getDateBySolar(1900,1,30).lYear,null,'1900-01-30属农历1899年，超出范围');
    assert.equal(calendar.getDateByLunar(1899,1,1),null);
    assert.equal(calendar.getDateByLunar(2101,1,1),null);
    assert.equal(calendar.getDateByLunar(2025,13,1),null);
    assert.equal(calendar.getDateByLunar(2024,12,30),null,'2024腊月为小月29天');
    const last = calendar.getDateBySolar(2100,12,31);
    assert.equal(last.sYear,2100);
    assert.notEqual(last.lYear,null);
});

test('UTC一致性（负时区回归）', ()=>{
    for(const y of [1900,2024,2025,2100]){
        for(let m=1;m<=12;m++){
            for(const d of [1,15,28]){
                const solar = getSolarByTimestamp(getTimestampBySolar(y,m,d));
                assert.equal(solar.sYear,y);
                assert.equal(solar.sMonth,m);
                assert.equal(solar.sDay,d);
            }
        }
    }
});

test('公历月天数', ()=>{
    assert.equal(getSolarMonthDays(2024,2),29);
    assert.equal(getSolarMonthDays(2025,2),28);
    assert.equal(getSolarMonthDays(2024,4),30);
    assert.equal(getSolarMonthDays(2024,12),31);
});

test('节日设立日期过滤', ()=>{
    assert.ok(!calendar.getDateBySolar(1948,10,1).festival.includes('国庆节'));
    assert.ok(calendar.getDateBySolar(1950,10,1).festival.includes('国庆节'));
});