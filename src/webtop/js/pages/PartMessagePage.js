/**
 * Created by benyue.liu on 2016/12/7.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Link} from 'react-router';
import {Spin,Icon,message} from 'antd';

import AddPartSetModal from '../components/AddPartSetModal';
import PartGrid from '../components/PartGrid';
import * as modelApi from '../apis/modelApi';

class PartMessagePage extends Component {

    constructor(props){
        super(props);
        this.state = {
            parts: [],
            addPartModalVisible: false
        };
    }

    render(){
        const {lang} = this.props;
        const {addPartModalVisible,parts} = this.state;
        const partGridStyle = {
            marginLeft: 0,
            marginRight: 0
        };
        const partGridAddStyle = {
            marginLeft: 0,
            marginRight: 0,
            marginTop: 10
        };
        return (
            <div className="v-app-wrap">
                <div className="v-main-container"  style={{paddingTop: '60px'}}>
                    <div className="v-part-message">
                        <PartGrid data={parts} span={6} gutter={16} isLink={true} style={partGridStyle}/>
                        <PartGrid data={[{id: "add",name:lang.addPart}]} icon={<Icon type="plus" />} span={6} gutter={16}
                              style={partGridAddStyle} onClick={this.handleAddPartClick.bind(this)}/>
                    </div>
                </div>
                <AddPartSetModal visible={addPartModalVisible} onChange={this.handleSetPartChange.bind(this)} onShowModal={this.handleHideSetPartModal.bind(this)}/>
            </div>
        )
    }

    componentDidMount() {
        const {appState,loadAppInitialBootData,groups,listGroupsRequest} = this.props;
        if (!appState.appLoaded) {
            loadAppInitialBootData();
        }
        if(groups && groups.count()){
            this.parseParts(groups,appState);
        }else{
            listGroupsRequest();
        }
    }

    componentWillReceiveProps(newProps) {
        const {appState, error,groups,listGroupsRequest} = newProps;

        if (!appState.appLoaded) {
            return;
        }

        const {router} = this.context;
        const {currentUser} = appState;
        if (!currentUser) {
            router.push('/signin');
            return;
        }

        if(groups != this.props.groups){
            if(groups && groups.count()){
                this.parseParts(groups,appState);
            }else{
                listGroupsRequest();
            }
        }

        if (error && error !== this._lastError) {
            message.error(error.message);
            this._lastError = error;
        }
    }

    handleSetPartChange(obj){
        const {listGroupsRequest,setError,lang} = this.props;
        if(obj && obj.name){
            modelApi.createModel({model: obj}).then(() => {
                message.success(lang.addSuccessfully);
            }).then(() => {
                listGroupsRequest();
            }).catch(err => {
                setError(err);
            })
        }
    }

    handleHideSetPartModal(){
        this.setState({
            addPartModalVisible: false
        });
    }

    handleAddPartClick(){
        this.setState({
            addPartModalVisible: true
        });
    }

    parseParts(groups,appState){
        let parts = [];
        const isAdmin = webtop.isAdminUser(appState);
        const loopParts = function (groups) {
            if(!groups || !groups.count()){
                return [];
            }
            groups.map(group => {
                const type = group.get('type'),
                    subGroups = group.get('subGroups');
                if (type == 'part') {
                    const permissions = group.get('permissions');
                    if(isAdmin || (permissions && permissions.count())){
                        parts.push({
                            id: group.get('id'),
                            name: group.get('code')
                        });
                    }
                }
                if(subGroups){
                    loopParts(subGroups);
                }
            });
        };
        loopParts(groups);
        this.setState({
            parts
        });
    }

    handleOpenPartsPage(part){
        if(part){
            this.context.router.push(`/parts/${part.id}`);
        }
    }
}

PartMessagePage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PartMessagePage,
    stateProps: [
        'lang',
        'groups',
        'error',
        'appState',
    ],
    actionProps: [
        'setError',
        'listGroupsRequest',
        'loadAppInitialBootData'
    ]
})