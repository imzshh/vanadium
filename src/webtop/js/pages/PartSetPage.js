/**
 * Created by benyue.liu on 2016/12/7.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Link} from 'react-router';
import {Spin,Icon,message} from 'antd';

import TopNav from '../components/TopNav';
import AddPartSetModal from '../components/AddPartSetModal';

class PartSetPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            parts: [],
            addPartModalVisible: false
        };
    }

    render(){
        const {lang} = this.props;
        const {addPartModalVisible} = this.state;
        let newList = this.getPartList();
        return (
            <div className="v-app-wrap">
                <TopNav/>
                <div className="v-main-container"  style={{paddingTop: '100px'}}>
                    <ul className='v-launch-list'>
                        {newList}
                        <li key="add" onClick={this.handleAddPartClick.bind(this)}>
                            <span className='v-launch-span'>
                                <Icon type="plus" />{lang.addPart}
                            </span>
                        </li>
                    </ul>
                </div>
                <AddPartSetModal visible={addPartModalVisible} onChange={this.handleSetPartChange.bind(this)} onShowModal={this.handleHideSetPartModal.bind(this)}/>
            </div>
        )
    }

    componentDidMount() {
        const {appState,loadAppInitialState} = this.props;
        if (!appState.appLoaded) {
            loadAppInitialState();
        }
    }

    componentWillReceiveProps(newProps) {
        const {appState, error} = newProps;

        if (!appState.appLoaded) {
            return;
        }

        const {router} = this.context;
        const {currentUser} = appState;
        if (!currentUser) {
            router.push('/signin');
            return;
        }

        if (error && error !== this._lastError) {
            message.error(error.message);
            this._lastError = error;
        }
    }

    handleSetPartChange(obj){
        const {parts} = this.state;
        let newList = [].concat(parts);
        if(obj){
            newList.push(obj)
        }
        this.setState({
            parts: newList
        });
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

    surePartPermissions(groups){
        let isExistPermissions = false;
        groups.map(group => {
            const type = group.get('type'),subGroups = group.get('subGroups');
            if (type == 'part' && !isExistPermissions) {
                isExistPermissions = true;
                const permissions = group.get('permissions');
                if(!permissions || !permissions.count()){
                    isExistPermissions = false;
                }
            }
            if(subGroups){
                this.surePartPermissions(subGroups);
            }
        });
        return isExistPermissions;
    }

    getPartList(){
        const {parts} = this.state;
        const liOption = [];
        if(parts && parts.length){
            parts.forEach(item => {
                liOption.push(<li key={item.id}>
                    <span className='v-launch-span'>{item.name}</span>
                </li>)
            });
        }
        return liOption;
    }
}

PartSetPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PartSetPage,
    stateProps: [
        'lang',
        'groups',
        'error',
        'appState',
    ],
    actionProps: [
        'setError',
        'listGroupsRequest',
        'loadAppInitialState',
        'listUserSettingRequest'
    ]
})