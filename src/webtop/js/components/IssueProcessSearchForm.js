/**
 * Created by benyue.liu on 2016/11/17.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Input,Row,Col,Button,Form,Select,DatePicker} from 'antd';
const Option = Select.Option;

class IssueProcessSearchForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            commonSearchValue: '',
            showType: 'common'
        };
    }

    render(){
        const {lang,form,issueTypesOrReasons,users,cancelState} = this.props;
        const {showType,commonSearchValue} = this.state;
        const {getFieldDecorator} = form;
        const formItemLayout = {
            labelCol: { span: 6 },
            wrapperCol: { span: 18},
        };
        const formItemLayoutNotLabel = {
            wrapperCol: { span: 18 ,offset: 6},
        };
        const {shopList,partList} = this.getShopsOrPartsList();
        const loopSelect = (data,getType) => {
            const optionHtml = [];
            if(!data){
                return optionHtml;
            }
            data.forEach((item,index) => {
                let value = item[getType] + '';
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
                                    {getFieldDecorator('title')(
                                        <Input placeholder={lang.title}/>
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.shop}>
                                    {getFieldDecorator('shopId')(
                                        <Select placeholder={lang.pleaseSelectShop}>
                                            {loopSelect(shopList,'id')}
                                        </Select>
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.part}>
                                    {getFieldDecorator('partId')(
                                        <Select placeholder={lang.pleaseSelectPart}>
                                            {loopSelect(partList,'id')}
                                        </Select>
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.type}>
                                    {getFieldDecorator('type')(
                                        <Select tags placeholder={lang.pleaseSelectType}>
                                            {loopSelect(issueTypes,'name')}
                                        </Select>
                                    )}
                                </Form.Item>
                            </Col>
                            {
                                cancelState ? '' :
                                    <Col span={spanNumber}>
                                        <Form.Item {...formItemLayout} label={lang.state}>
                                            {getFieldDecorator('state')(
                                                <Select tags placeholder={lang.pleaseSelectProcessState}>
                                                    {loopSelect(processState,'state')}
                                                </Select>
                                            )}
                                        </Form.Item>
                                    </Col>
                            }
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.raisePerson}>
                                    {getFieldDecorator('raisePersonId')(
                                        <Select placeholder={lang.pleaseSelectRaisePerson}>
                                            {loopSelect(operators,'id')}
                                        </Select>
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.analyzePerson}>
                                    {getFieldDecorator('analyzePersonId')(
                                        <Select placeholder={lang.pleaseSelectAnalyzePerson}>
                                            {loopSelect(operators,'id')}
                                        </Select>
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.solvePerson}>
                                    {getFieldDecorator('solvePersonId')(
                                        <Select placeholder={lang.pleaseSelectSolvePerson}>
                                            {loopSelect(operators,'id')}
                                        </Select>
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.verifyPerson}>
                                    {getFieldDecorator('verifyPersonId')(
                                        <Select placeholder={lang.pleaseSelectVerifyPerson}>
                                            {loopSelect(operators,'id')}
                                        </Select>
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.raiseTime}>
                                    <Col span="11">
                                        <Form.Item>
                                            {getFieldDecorator('startedAtFrom')(
                                                <DatePicker format="YYYY-MM-DD"/>
                                            )}
                                        </Form.Item>
                                    </Col>
                                    <Col span="2">
                                        <p className="ant-form-split">-</p>
                                    </Col>
                                    <Col span="11">
                                        <Form.Item>
                                            {getFieldDecorator('startedAtTo')(
                                                <DatePicker format="YYYY-MM-DD"/>
                                            )}
                                        </Form.Item>
                                    </Col>
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.updateTime}>
                                    <Col span="11">
                                        <Form.Item>
                                            {getFieldDecorator('updatedAtFrom')(
                                                <DatePicker format="YYYY-MM-DD"/>
                                            )}
                                        </Form.Item>
                                    </Col>
                                    <Col span="2">
                                        <p className="ant-form-split">-</p>
                                    </Col>
                                    <Col span="11">
                                        <Form.Item>
                                            {getFieldDecorator('updatedAtTo')(
                                                <DatePicker format="YYYY-MM-DD"/>
                                            )}
                                        </Form.Item>
                                    </Col>
                                </Form.Item>
                            </Col>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayout} label={lang.completedAt}>
                                    <Col span="11">
                                        <Form.Item>
                                            {getFieldDecorator('finishedAtFrom')(
                                                <DatePicker format="YYYY-MM-DD"/>
                                            )}
                                        </Form.Item>
                                    </Col>
                                    <Col span="2">
                                        <p className="ant-form-split">-</p>
                                    </Col>
                                    <Col span="11">
                                        <Form.Item>
                                            {getFieldDecorator('finishedAtTo')(
                                                <DatePicker format="YYYY-MM-DD"/>
                                            )}
                                        </Form.Item>
                                    </Col>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={spanNumber}>
                                <Form.Item {...formItemLayoutNotLabel}>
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
        const {users,userListDataRequest,issueTypesOrReasons,listIssueTypesOrReasonsRequest,
            groups,listGroupsRequest,parts,listPartsRequest} = this.props;
        if(!issueTypesOrReasons || !issueTypesOrReasons.length){
            listIssueTypesOrReasonsRequest(['issueTypes,issueReasons']);
        }
        if(!users.count()){
            userListDataRequest();
        }
        if(!groups || !groups.count()){
            listGroupsRequest();
        }
        if(!parts || !parts.count()){
            listPartsRequest();
        }
    }

    handleSubmit(e) {
        e.preventDefault();
        const dateFormat = "YYYY-MM-DD";
        this.props.form.validateFields((err, values) => {
            values.shopId = values.shopId ? parseInt(values.shopId,10) : values.shopId;
            values.partId = values.partId ? parseInt(values.partId,10) : values.partId;
            values.raisePersonId = values.raisePersonId ? parseInt(values.raisePersonId,10) : values.raisePersonId;
            values.analyzePersonId = values.analyzePersonId ? parseInt(values.analyzePersonId,10) : values.analyzePersonId;
            values.solvePersonId = values.solvePersonId ? parseInt(values.solvePersonId,10) : values.solvePersonId;
            values.verifyPersonId = values.verifyPersonId ? parseInt(values.verifyPersonId,10) : values.verifyPersonId;
            values.startedAtFrom = values.startedAtFrom ? values.startedAtFrom.format(dateFormat) : values.startedAtFrom;
            values.startedAtTo = values.startedAtTo ? values.startedAtTo.format(dateFormat) : values.startedAtTo;
            values.updatedAtFrom = values.updatedAtFrom ? values.updatedAtFrom.format(dateFormat) : values.updatedAtFrom;
            values.updatedAtTo = values.updatedAtTo ? values.updatedAtTo.format(dateFormat) : values.updatedAtTo;
            values.finishedAtFrom = values.finishedAtFrom ? values.finishedAtFrom.format(dateFormat) : values.finishedAtFrom;
            values.finishedAtTo = values.finishedAtTo ? values.finishedAtTo.format(dateFormat) : values.finishedAtTo;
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
        const {groups,parts} = this.props;
        if(!groups || !groups.count()){
            return [];
        }
        const partList = [],shopList = [];
        let shopName = '';
        function trimParts(groups,parentName) {
            groups.forEach(group => {
                const type = group.get('type'),
                    id = group.get('id'),
                    code = group.get('code'),
                    subGroups = group.get('subGroups');
                if(parentName){
                    shopName = parentName + "/" + code;
                }else{
                    shopName = code;
                }
                if(type == 'shop'){
                    shopList.push({
                        key: id,
                        id: id,
                        name: shopName
                    });
                }
                if(subGroups){
                    trimParts(subGroups,shopName);
                }
            });
        }
        trimParts(groups);
        if(parts && parts.count()){
            parts.forEach(part => {
                partList.push({
                    id: part.get('id'),
                    name: part.get('name')
                });
            });
        }
        return {shopList,partList};
    }

    setStateDescribe(){
        const {lang} = this.props;
        return [{
            state: 2,
            name: lang.raising
        },{
            state: 4,
            name: lang.waitDistribute
        },{
            state: 8,
            name: lang.distributing
        },{
            state: 16,
            name: lang.waitAnalyze
        },{
            state: 32,
            name: lang.analyzing
        },{
            state: 64,
            name: lang.waitSolve
        },{
            state: 128,
            name: lang.solving
        },{
            state: 256,
            name: lang.waitVerify
        },{
            state: 512,
            name: lang.verifying
        }];
    }
}

IssueProcessSearchForm = Form.create()(IssueProcessSearchForm);

export default reduxUtility.connectComponent({
    component: IssueProcessSearchForm,
    stateProps: [
        'lang',
        'parts',
        'groups',
        'users',
        'issueTypesOrReasons'
    ],
    actionProps: [
        'listIssueTypesOrReasonsRequest',
        'userListDataRequest',
        'listGroupsRequest',
        'listPartsRequest'
    ]
});