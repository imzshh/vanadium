/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {InputNumber,Form,Radio,message} from 'antd';
const RadioGroup = Radio.Group;

class BaseLineSetControl extends Component {

    constructor(props){
        super(props);
        const {statType,avgLine,rangeLine,sigmaLine,sixSigmaLine,cpLine,cpkLine,specLine} = props.value || {};
        this.state = {
            statType: statType || 'Average',
            avgLine: avgLine || 0.2,
            rangeLine: rangeLine || 0.2,
            sigmaLine: sigmaLine || 0.2,
            sixSigmaLine: sixSigmaLine || 1.33,
            cpLine: cpLine || 3,
            cpkLine: cpkLine || 3,
            specLine: specLine || 0
        }
    }

    render(){
        const {lang} = this.props;
        const {statType,avgLine,rangeLine,sigmaLine,sixSigmaLine,cpLine,cpkLine,specLine} = this.state;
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
        const radioStyle = {
            display: 'block'
        };
        const formItemLayout = {
            labelCol: {span: 8},
            wrapperCol: {span: 16},
        };
        return (
            <div>
                <Form.Item {...formItemLayout} label={lang.statisticType}>
                    <RadioGroup value={statType} onChange={this.handleStatTypeChanged.bind(this)}>
                        <Radio style={radioStyle} key="average" value='Average'>{lang.average}</Radio>
                        <Radio style={radioStyle} key="range" value='Range'>{lang.range}</Radio>
                        <Radio style={radioStyle} key="sigma" value='Sigma'>{lang.sigma}</Radio>
                        <Radio style={radioStyle} key="6sigma" value='SixSigma'>{lang.sixSigma}</Radio>
                        <Radio style={radioStyle} key="cp" value='CP'>{lang.cpValue}</Radio>
                        <Radio style={radioStyle} key="pp" value='PP'>{lang.ppValue}</Radio>
                        <Radio style={radioStyle} key="cpk" value='CPK'>{lang.cpkValue}</Radio>
                        <Radio style={radioStyle} key="ppk" value='PPK'>{lang.ppkValue}</Radio>
                        <Radio style={radioStyle} key="spec" value='SPEC'>{lang.percentageOfPass}</Radio>
                    </RadioGroup>
                </Form.Item>
                <Form.Item {...formItemLayout} label={lang.baseLine}>
                    <InputNumber step={0.01} value={baseLine} onChange={(value) => this.handleBaseLineChange(key,value)}/>
                </Form.Item>
           </div>
        )
    }

    handleStatTypeChanged(e){
        this.setState({
            statType: e.target.value
        },() => {
            this.handleSureFormSetting({
                statType: e.target.value
            });
        });
    }

    handleBaseLineChange(key,value){
        if(key){
            this.setState({
                [key]: value
            },() => {
                this.handleSureFormSetting({
                    [key]: value
                });
            });
        }
    }

    handleSureFormSetting(value){
        const {onChange} = this.props;
        const {statType,avgLine,rangeLine,sigmaLine,sixSigmaLine,cpLine,cpkLine,specLine} = this.state;
        let data = {statType,avgLine,rangeLine,sigmaLine,sixSigmaLine,cpLine,cpkLine,specLine};
        if(value){
            data = Object.assign({},data,value);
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