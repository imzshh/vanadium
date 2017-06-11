/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import {Select} from 'antd';
const Option = Select.Option;

class ValueSourceFormControl extends Component {

    render(){
        const {value,placeholder,lang,type} = this.props;
        let valueSourceChildren = [{
            name: lang.manualSetting,
            value: 'specified'
        },{
            name: lang.urlParams,
            value: 'queryString'
        },{
            name: lang.pageAttribute,
            value: 'pageAttribute'
        },{
            name: lang.reportAttribute,
            value: 'reportAttribute'
        }];
        if(type == 'report'){
            valueSourceChildren = [{
                name: lang.manualSetting,
                value: 'specified'
            },{
                name: lang.urlParams,
                value: 'queryString'
            }];
        }else if(type == 'page' || type == 'dataSource'){
            valueSourceChildren = [{
                name: lang.manualSetting,
                value: 'specified'
            },{
                name: lang.urlParams,
                value: 'queryString'
            },{
                name: lang.reportAttribute,
                value: 'reportAttribute'
            }];
        }
        return (
            <Select value={value} placeholder={placeholder} onChange={this.handleSelectedValueChange.bind(this)}>
                {
                    valueSourceChildren && valueSourceChildren.map((item,index) => {
                        return <Option value={item.value} key={index}>{item.name}</Option>;
                    })
                }
            </Select>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        const {value} = this.props;
        return nextProps.value != value;
    }

    handleSelectedValueChange(value){
        const {onChange} = this.props;
        onChange(value);
    }
}

export default reduxUtility.connectComponent({
    component: ValueSourceFormControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});