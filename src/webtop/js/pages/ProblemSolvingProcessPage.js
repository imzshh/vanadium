/**
 * Created by benyue.liu on 2016/10/19.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Card,Tree,Modal,Steps,Menu,Input,Button,Select,Icon,message} from 'antd';
const Step = Steps.Step;
const Option = Select.Option;

import RaiseIssueBox from '../components/RaiseIssueBox';
import AnalyzeIssueBox from '../components/AnalyzeIssueBox';
import VerifyIssueBox from '../components/VerifyIssueBox';

class ProblemSolvingProcessPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            problemId: '',
            problemDetail: null,
            searchValue: '',
            problemList: []
        };
    }

    render(){
        const {lang} = this.props;
        const {problemId,problemList,searchValue,problemDetail} = this.state;
        let leftNavStyle = 'v-hide-div',leftNavNoData = 'v-no-data-prompt',showList = [];
        if(problemList && problemList.length){
            leftNavStyle = '';
            leftNavNoData = 'v-hide-div';
        }
        const loopMenu = data => data.map((item) => {
            return <Menu.Item key={item.id}>{item.name}</Menu.Item>;
        });
        if(problemList && problemList.length){
            let list = [].concat(problemList);
            list.forEach(item => {
                if(searchValue){
                    let name = (item.name).toUpperCase();
                    let valueUp = searchValue.toUpperCase();
                    if(name.indexOf(valueUp) != -1 || reportId == item.id){
                        showList.push(item);
                    }
                }else{
                    showList.push(item);
                }
            });
        }
        return (
            <div className="v-summary-charts-page">
                <div className="v-ps-process-page">
                    <Input type="textarea" placeholder="Autosize height based on content lines" autosize={true} />
                    <Steps direction="vertical" current={1}>
                        <Step title={lang.raiseIssue} description={<RaiseIssueBox formData={problemDetail}/>}>
                        </Step>
                        <Step title={lang.analyzeIssue} description={<AnalyzeIssueBox formData={problemDetail}/>}>
                        </Step>
                        <Step title={lang.solveIssue} description="This is a description.">
                        </Step>
                        <Step title={lang.verifyIssue} description={<VerifyIssueBox formData={problemDetail}/>}>
                        </Step>
                        <Step title={lang.returnIssue} description="This is a description.">
                        </Step>
                    </Steps>
                </div>
            </div>
        )
    }

    componentDidMount(){

    }
}

ProblemSolvingProcessPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ProblemSolvingProcessPage,
    stateProps: [
        'lang',
        'models',
        'groups'
    ],
    actionProps: [
    ]
});