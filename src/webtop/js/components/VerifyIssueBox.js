/**
 * Created by benyue.liu on 2016/10/24.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Modal,Menu,Input,Button,Form,Radio,Icon,message} from 'antd';
const FormItem = Form.Item;
const RadioGroup = Radio.Group;

import IssueDescriptionBox from './IssueDescriptionBox';

class VerifyIssueBox extends Component {

    constructor(props){
        super(props);
        const {lang} = this.props;
        this.state = {
            verifyResult: lang.valid
        };
    }

    render(){
        const {lang,style,formData} = this.props;
        const {verifyResult} = this.state;
        const formItemLayout = {
            labelCol: { span: 2 },
            wrapperCol: { span: 21,offset: 1}
        };
        return (
            <div style={style}>
                <Form form={this.props.form} horizontal>
                    <FormItem {...formItemLayout} label={lang.verifyResult}>
                        <RadioGroup onChange={this.handleSelectVerifyResultChange.bind(this)} value={verifyResult}>
                            <Radio key="valid" value={lang.valid}>{lang.valid}</Radio>
                            <Radio key="partlyValid" value={lang.partlyValid}>{lang.partlyValid}</Radio>
                            <Radio key="invalid" value={lang.invalid}>{lang.invalid}</Radio>
                        </RadioGroup>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.verifyDescription} style={{lineHeight: 0}}>
                        <IssueDescriptionBox data={formData ? formData.verifyDescription : {}}/>
                    </FormItem>
                </Form>
            </div>
        )
    }

    componentWillMount(){
        this.initPageSettingState(this.props);
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.formData != this.props.formData){
            this.initPageSettingState(nextProps);
        }
    }

    initPageSettingState(nowProps){
        const {formData} = nowProps;
        if(formData){
            this.setState({
                verifyResult: formData.issueReasons || ''
            });
        }
    }

    handleSelectVerifyResultChange(e){
        this.setState({
            verifyResult: e.target.value
        });
    }
}

export default reduxUtility.connectComponent({
    component: VerifyIssueBox,
    stateProps: [
        'lang'
    ],
    actionProps: []
});