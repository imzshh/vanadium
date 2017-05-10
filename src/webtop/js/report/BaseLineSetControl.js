/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {InputNumber,Form,Select,message} from 'antd';
const Option = Select.Option;

class BaseLineSetControl extends Component {

    render(){
        const {lang,value} = this.props;
        const {statType,avgLine,rangeLine,sigmaLine,sixSigmaLine,cpLine,cpkLine,specLine} = value || {};
        let baseLine = '',key = '';
        switch (statType){
            case 'Average':
                baseLine = avgLine;
                key = 'avgLine';
                break;
            case 'Range':
                baseLine = rangeLine;
                key = 'rangeLine';
                break;
            case 'Sigma':
                baseLine = sigmaLine;
                key = 'sigmaLine';
                break;
            case 'SixSigma':
                baseLine = sixSigmaLine;
                key = 'sixSigmaLine';
                break;
            case 'CP':
                baseLine = cpLine;
                key = 'cpLine';
                break;
            case 'PP':
                baseLine = cpLine;
                key = 'cpLine';
                break;
            case 'CPK':
                baseLine = cpkLine;
                key = 'cpkLine';
                break;
            case 'PPK':
                baseLine = cpkLine;
                key = 'cpkLine';
                break;
            case 'SPEC':
                baseLine = specLine;
                key = 'specLine';
                break;
        }
        return (
            <div>
                <Select value={statType} onChange={this.handleStatTypeChanged.bind(this)} style={{display: 'block',marginBottom: 8}}>
                    <Option key="average" value='Average'>{lang.average}</Option>
                    <Option key="range" value='Range'>{lang.range}</Option>
                    <Option key="sigma" value='Sigma'>{lang.sigma}</Option>
                    <Option key="6sigma" value='SixSigma'>{lang.sixSigma}</Option>
                    <Option key="cp" value='CP'>{lang.cpValue}</Option>
                    <Option key="pp" value='PP'>{lang.ppValue}</Option>
                    <Option key="cpk" value='CPK'>{lang.cpkValue}</Option>
                    <Option key="ppk" value='PPK'>{lang.ppkValue}</Option>
                    <Option key="spec" value='SPEC'>{lang.percentageOfPass}</Option>
                </Select>
                <InputNumber step={0.01} value={baseLine} onChange={(value) => this.handleBaseLineChange(key,value)}/>
           </div>
        )
    }

    handleStatTypeChanged(value){
        this.handleSureFormSetting({
            statType: value
        });
    }

    handleBaseLineChange(key,value){
        if(key){
            this.handleSureFormSetting({
                [key]: value
            });
        }
    }

    handleSureFormSetting(changeValue){
        const {onChange,value} = this.props;
        const {statType,avgLine,rangeLine,sigmaLine,sixSigmaLine,cpLine,cpkLine,specLine} = value || {};
        let data = {statType,avgLine,rangeLine,sigmaLine,sixSigmaLine,cpLine,cpkLine,specLine};
        if(changeValue){
            data = Object.assign({},data,changeValue);
        }
        onChange && onChange(data);
    }
}

export default reduxUtility.connectComponent({
    component: BaseLineSetControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});