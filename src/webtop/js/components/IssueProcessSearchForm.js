/**
 * Created by benyue.liu on 2016/11/17.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Card,Modal,Input,Row,Col,Icon,Button,Form,Select,DatePicker,message} from 'antd';
const Option = Select.Option;
const RangePicker = DatePicker.RangePicker;

class IssueProcessSearchForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            commonSearchValue: '',
            showType: 'common'
        };
    }

    render(){
        const {lang,form,issueTypesOrReasons,users} = this.props;
        const {showType,commonSearchValue} = this.state;
        const {getFieldProps} = form;
        const formItemLayout = {
            labelCol: { span: 5 },
            wrapperCol: { span: 18 ,offset: 1},
        };
        const {shopList,partList} = this.getShopsOrPartsList();
        const loopSelect = (data,getType) => {
            const optionHtml = [];
            if(!data){
                return optionHtml;
            }
            data.forEach((item,index) => {
                let value = item[getType];
                optionHtml.push(<Option key={index} value={value}>{item.name}</Option>);
            });
            return optionHtml;
        };

        let issueTypes = [],operators = [];
        if(issueTypesOrReasons && issueTypesOrReasons.length){
            issueTypesOrReasons.forEach(item => {
                if(item.code == 'issueTypes'){
                    issueTypes = item.items;
                }
            });
        }
        if(users && users.count()){
            users.map(user => {
                const item = {
                    id: user.get('id'),
                    name: user.get('account')
                };
                operators.push(item);
            });
        }

        let commonSearchInputClass = "v-search-input",advancedSearchInputClass = 'v-hide-div';
        if(showType == 'advanced'){
            advancedSearchInputClass = 'v-advanced-search-div';
            commonSearchInputClass = 'v-hide-div';
        }
        const processState = this.setStateDescribe();
        const rangPicker = {
            valuePropName: 'selectedValue',
            initialValue: [undefined,undefined]
        };
        const spanNumber = 6;
        return(
            <div className="v-search-div">
                <div className={commonSearchInputClass}>
                    <ul className="v-inline-ul">
                        <li>
                            <Input placeholder={lang.query} style={{width: 200}} value={commonSearchValue} onChange={this.handleCommonSearchValueChange.bind(this)}/>
                        </li>
                        <li>
                            <Button type="primary" onClick={this.handleCommonQueryClick.bind(this)}>{lang.query}</Button>
                        </li>
                        <li>
                            <Button onClick={this.handleShowAdvancedSearchDivClick.bind(this)}>{lang.advancedSearch}</Button>
                        </li>
                    </ul>
                </div>
                <div className={advancedSearchInputClass}>
                    <Form  horizontal>
                        <Row>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.title}>
                                    <Input placeholder={lang.title} {...getFieldProps('title')}/>
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.shop}>
                                    <Select placeholder={lang.pleaseSelectShop} {...getFieldProps('shopId')}>
                                        {loopSelect(shopList,'id')}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.part}>
                                    <Select placeholder={lang.pleaseSelectPart} {...getFieldProps('partId')}>
                                        {loopSelect(partList,'id')}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.type}>
                                    <Select placeholder={lang.pleaseSelectType} {...getFieldProps('type')}>
                                        {loopSelect(issueTypes,'name')}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.state}>
                                    <Select placeholder={lang.pleaseSelectProcessState} {...getFieldProps('state')}>
                                        {loopSelect(processState,'state')}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.raisePerson}>
                                    <Select placeholder={lang.pleaseSelectRaisePerson} {...getFieldProps('raisePersonId')}>
                                        {loopSelect(operators,'id')}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.analyzePerson}>
                                    <Select placeholder={lang.pleaseSelectAnalyzePerson} {...getFieldProps('analyzePersonId')}>
                                        {loopSelect(operators,'id')}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.solvePerson}>
                                    <Select placeholder={lang.pleaseSelectSolvePerson} {...getFieldProps('solvePersonId')}>
                                        {loopSelect(operators,'id')}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.verifyPerson}>
                                    <Select placeholder={lang.pleaseSelectVerifyPerson} {...getFieldProps('verifyPersonId')}>
                                        {loopSelect(operators,'id')}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.raiseTime}>
                                    <RangePicker format="yyyy-MM-dd" {...getFieldProps('raiseIssueTime',rangPicker)}/>
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.updateTime}>
                                    <RangePicker format="yyyy-MM-dd" {...getFieldProps('updateIssueTime',rangPicker)}/>
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.completedAt}>
                                    <RangePicker format="yyyy-MM-dd" {...getFieldProps('finishIssueTime',rangPicker)}/>
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={<span></span>}>
                                    <ul className="v-inline-ul">
                                        <li>
                                            <Button type="primary" onClick={this.handleSubmit.bind(this)}>{lang.search}</Button>
                                        </li>
                                        <li>
                                            <Button onClick={this.handleCancelSearch.bind(this)}>{lang.cancel}</Button>
                                        </li>
                                    </ul>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                </div>
            </div>
        )
    }

    componentDidMount(){
        const {users,userListDataRequest,issueTypesOrReasons,listIssueTypesOrReasonsRequest} = this.props;
        if(!issueTypesOrReasons || !issueTypesOrReasons.length){
            listIssueTypesOrReasonsRequest(['issueTypes,issueReasons']);
        }
        if(!users.count()){
            userListDataRequest();
        }
    }

    handleSubmit(e) {
        e.preventDefault();
        this.props.form.validateFields((err, values) => {
            console.log('advancedSearch',values);
            const {onAdvancedSearch} = this.props;
            if(onAdvancedSearch){
                onAdvancedSearch(values);
            }
        });
    }

    handleCommonQueryClick(){
        const {onCommonSearch} = this.props;
        if(onCommonSearch){
            const {commonSearchValue} = this.state;
            onCommonSearch(commonSearchValue);
        }
    }

    handleShowAdvancedSearchDivClick(){
        this.setState({
            showType: 'advanced'
        },() => {
            const {onShowType} = this.props;
            if(onShowType){
                onShowType('advanced');
            }
        });
    }

    handleCommonSearchValueChange(e){
        this.setState({
            commonSearchValue: e.target.value
        });
    }

    handleCancelSearch(){
        this.setState({
            showType: 'common'
        },() => {
            const {onShowType} = this.props;
            if(onShowType){
                onShowType('common');
            }
        });
    }

    getShopsOrPartsList(){
        const {groups} = this.props;
        if(!groups || !groups.count()){
            return [];
        }
        const partList = [],shopList = [];
        function trimParts(groups) {
            groups.forEach(group => {
                const type = group.get('type'),
                    id = group.get('id'),
                    code = group.get('code'),
                    subGroups = group.get('subGroups');
                if(type == 'shop'){
                    shopList.push({
                        key: id,
                        id: id,
                        name: code
                    });
                }else if(type == 'part'){
                    partList.push({
                        key: id,
                        id: id,
                        name: code
                    });
                }
                if(subGroups){
                    trimParts(subGroups);
                }
            });
        }
        trimParts(groups);
        return {shopList,partList};
    }

    setStateDescribe(){
        const {lang} = this.props;
        return [{
            state: 1,
            name: lang.waitRaise
        },{
            state: 2,
            name: lang.raising
        },{
            state: 4,
            name: lang.waitAnalyze
        },{
            state: 8,
            name: lang.analyzing
        },{
            state: 16,
            name: lang.waitSolve
        },{
            state: 32,
            name: lang.solving
        },{
            state: 64,
            name: lang.waitVerify
        },{
            state: 128,
            name: lang.verifying
        },{
            state: 256,
            name: lang.completed
        },{
            state: 512,
            name: lang.archived
        },{
            state: 1024,
            name: lang.canceled
        }];
    }
}

IssueProcessSearchForm = Form.create()(IssueProcessSearchForm);

export default reduxUtility.connectComponent({
    component: IssueProcessSearchForm,
    stateProps: [
        'lang',
        'groups',
        'users',
        'issueTypesOrReasons'
    ],
    actionProps: [
        'listIssueTypesOrReasonsRequest',
        'userListDataRequest'
    ]
});