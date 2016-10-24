/**
 * Created by benyue.liu on 2016/10/24.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Modal,Menu,Input,Button,Form,Select,Icon,message} from 'antd';
const FormItem = Form.Item;
const Option = Select.Option;

import IssueDescriptionBox from './IssueDescriptionBox';

class AnalyzeIssueBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            issueReasons: [],
            selectedReasons: [],
            solvePersons: [],
            solvePersonId: undefined,
        };
    }

    render(){
        const {lang,style,formData} = this.props;
        const {issueReasons,selectedReasons,solvePersonId,solvePersons} = this.state;
        const loopSelect = data => data.map((item) => {
            return <Option key={item.id}>{item.name}</Option>;
        });
        const formItemLayout = {
            labelCol: { span: 2 },
            wrapperCol: { span: 21,offset: 1}
        };
        return (
            <div style={style}>
                <Form form={this.props.form} horizontal>
                    <FormItem {...formItemLayout} label={lang.issueReason}>
                        <Select multiple placeholder={lang.pleaseSelectReasons} value={selectedReasons} onChange={this.handleSelectIssueReasonsChange.bind(this)}>
                            {loopSelect(issueReasons)}
                        </Select>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.analyzeDescription} style={{lineHeight: 0}}>
                        <IssueDescriptionBox data={formData ? formData.analyzeDescription : {}}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.solvePerson}>
                        <Select placeholder={lang.pleaseSelectSolvePerson} value={solvePersonId} onChange={this.handleSelectSolvePersonIdChange.bind(this)}>
                            {loopSelect(solvePersons)}
                        </Select>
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
                selectedReasons: formData.issueReasons || [],
                solvePersonId: formData.solvePersonId,
            });
        }
    }

    handleSelectSolvePersonIdChange(selectedKeys){
        this.setState({
            solvePersonId: selectedKeys
        });
    }

    handleSelectIssueReasonsChange(selectedKeys){
        this.setState({
            selectedReasons: selectedKeys
        });
    }
}

export default reduxUtility.connectComponent({
    component: AnalyzeIssueBox,
    stateProps: [
        'lang'
    ],
    actionProps: []
});