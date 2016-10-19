/**
 * Created by benyue.liu on 2016/10/19.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Card,Tree,Modal,Steps,Menu,Input,Button,Select,Icon,message} from 'antd';
const Step = Steps.Step;
const Option = Select.Option;

import PoseProblemBox from '../components/PoseProblemBox';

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
                <div className="v-fixture-chart-left-nav"  style={{top: '55px'}}>
                    <div className="v-station-chart-add-btn">
                        <div className="v-toolbar" style={{margin: '0 2px'}}>
                            <Button onClick={this.handleAddProblemProcess.bind(this)}>{lang.newAdd}</Button>
                            <Button onClick={this.handleEditProblemProcess.bind(this)}>{lang.edit}</Button>
                            <Button onClick={this.handleCancelCurrentProblemProcess.bind(this)}>{lang.cancel}</Button>
                        </div>
                    </div>
                    <div className="v-station-chart-search-input">
                        <Input id="largeInput" size="large" placeholder={lang.query} value={searchValue}
                               onChange={this.handleSearchChanged.bind(this)}/>
                    </div>
                    <div className="v-station-chart-report-list">
                        <div className={leftNavNoData}>{lang.noData}</div>
                        <div className={leftNavStyle}>
                            <Menu selectedKeys={[problemId + '']} onClick={this.handleSelectMenuItem.bind(this)}>
                                {loopMenu(showList)}
                            </Menu>
                        </div>
                    </div>
                </div>
                <div className="v-summary-chart">
                    <Steps direction="vertical" current={1}>
                        <Step title="Finished" description={<PoseProblemBox formData={problemDetail} style={{width: 400,height: 600}}/>}>
                        </Step>
                        <Step title="In Progress" description="This is a description.">
                            This is a description.
                        </Step>
                        <Step title="Waiting" description="This is a description.">
                            This is a description.
                        </Step>
                    </Steps>
                </div>
            </div>
        )
    }

    componentDidMount(){

    }

    handleAddProblemProcess(){

    }

    handleEditProblemProcess(){

    }

    handleCancelCurrentProblemProcess(){

    }

    handleSearchChanged(e){
        this.setState({
            searchValue: e.target.value
        });
    }

    handleSelectMenuItem(item){
        this.setState({
            problemId: item.key
        });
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