import {getDateInfo} from './module/date.js';
import {getTimestampBySolar} from './module/solar.js';
import {getTimestampByLunar} from './module/lunar.js';

export default {
    getDateBySolar:function(sYear,sMonth,sDay){
        let timestamp = getTimestampBySolar(sYear,sMonth,sDay);
        return timestamp!==null?getDateInfo(timestamp):null;
    },
    getDateByLunar:function(lYear,lMonth,lDay,isLeap){
        let timestamp = getTimestampByLunar(lYear,lMonth,lDay,isLeap);
        return timestamp!==null?getDateInfo(timestamp):null;
    },
    getDateByTimestamp:function(timestamp){
        return getDateInfo(timestamp);
    },
    getToday:function(){
        const now = new Date();
        return this.getDateBySolar(now.getFullYear(), now.getMonth() + 1, now.getDate());
    }
};
