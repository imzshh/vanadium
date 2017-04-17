/**
 * Created by benyue.liu on 2017/4/17.
 */
import {Button,DatePicker,Select,InputNumber,Icon,Modal,Table} from 'antd';
import moment from 'moment';

export function getReportFormConfig(lang,type) {
    let disabled = false;
    if(type == 'edit'){
        disabled = true;
    }
    return {
        'sample': [{
            id: 'timeFrom',
            label: lang.startTime,
            controlType: DatePicker,
            controlPropsMapper: (controlProps, data) => {
                controlProps.format = 'YYYY-MM-DD HH:mm:ss';
                controlProps.showTime = true;
                return controlProps;
            },
            controlValueMapper: (data) => {
                return data.timeFrom ? moment(data.timeFrom || '','YYYY-MM-DD HH:mm:ss') : null;
            }
        },{
            id: 'timeTo',
            label: lang.endTime,
            controlType: DatePicker,
            controlPropsMapper: (controlProps, data) => {
                controlProps.format = 'YYYY-MM-DD HH:mm:ss';
                controlProps.showTime = true;
                return controlProps;
            },
            controlValueMapper: (data) => {
                return data.timeTo ? moment(data.timeTo || '','YYYY-MM-DD HH:mm:ss') : null;
            }
        },{
            id: 'codes',
            label: lang.carBodyCode,
            controlPropsMapper: (controlProps, data) => {
                controlProps.initialValue =  data.codes || '';
                return controlProps;
            }
        },{
            id: 'limit',
            label: lang.samplesCount,
            itemBefore: lang.nearest,
            itemAfter: lang.samplesEnd,
            controlType: InputNumber,
            controlPropsMapper: (controlProps, data) => {
                controlProps.initialValue =  data.limit || '';
                return controlProps;
            }
        }]
    };
}