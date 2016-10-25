/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Steps,Button,Form,Input,message} from 'antd';
const Step = Steps.Step;
const FormItem = Form.Item;

import RaiseIssueBox from '../components/RaiseIssueBox';
import AnalyzeIssueBox from '../components/AnalyzeIssueBox';
import VerifyIssueBox from '../components/VerifyIssueBox';
import SolveIssueBox from '../components/SolveIssueBox';

class InitiatingProcessPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            issueDetail: null,
            reasonValue: ''
        };
    }

    render(){
        const {lang} = this.props;
        const {issueDetail,reasonValue} = this.state;
        const formItemLayout = {
            labelCol: { span: 2 },
            wrapperCol: { span: 21,offset: 1}
        };
        return (
            <div>
                <Steps direction="vertical" current={1}>
                    <Step title={lang.raiseIssue} description={<RaiseIssueBox formData={issueDetail}/>}>
                    </Step>
                    <Step title={lang.analyzeIssue} description={<AnalyzeIssueBox formData={issueDetail}/>}>
                    </Step>
                    <Step title={lang.solveIssue} description={<SolveIssueBox formData={issueDetail}/>}>
                    </Step>
                    <Step title={lang.verifyIssue} description={<VerifyIssueBox formData={issueDetail}/>}>
                    </Step>
                    <Step title={lang.returnIssue} description={
                        <Form form={this.props.form} horizontal>
                            <FormItem {...formItemLayout} label={lang.returnReason}>
                                <Input autosize={true} value={reasonValue} type="textarea" onChange={this.handleReasonDescriptionChange.bind(this)}/>
                            </FormItem>
                        </Form>
                    }>
                    </Step>
                </Steps>

            </div>
        )
    }

    componentDidMount(){

    }

    handleReasonDescriptionChange(e){
        this.setState({
            reasonValue: e.target.value
        });
    }
}

export default reduxUtility.connectComponent({
    component: InitiatingProcessPage,
    stateProps: [
        'lang',
        'models',
        'groups'
    ],
    actionProps: [
    ]
});