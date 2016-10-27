/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon} from 'antd';

import NavMenu from '../components/NavMenu';

function getNavData(url,lang){
    return [{
        id: 'initiatingProcess',
        url: url + 'initiatingProcess',
        name: lang.initiateProcess
    },{
        id: 'pendingProcess',
        url: url + 'pendingProcess',
        name: lang.pendingProcess
    },{
        id: 'myProcess',
        url:  url + 'myProcess',
        name: lang.myProcess
    },{
        id: 'caseLibrary',
        url:  url + 'caseLibrary',
        name: lang.caseLibrary
    }];
}

class IssueSolveNav extends Component {

    render() {
        const {lang,current,context} = this.props;
        let url = this.getUrl() + '/';
        let data = getNavData(url,lang);
        let selectKey = current;
        if(data && data.length){
            selectKey = data[0].id;
            data.forEach(item => {
                if(current.indexOf(item.id) != -1){
                    selectKey = item.id;
                }
            });
        }
        return (
            <div className='v-two-level-menu'>
                <div className='v-middle-menu'>
                    <NavMenu data={data} current={selectKey} context={context}></NavMenu>
                </div>
            </div>
        )
    }

    getUrl(){
        const {shopId} = this.props.params;
        let url = `/shops`;
        if(shopId){
            url = url + `/${shopId}/PSProcess`
        }
        return url;
    }
}

export default reduxUtility.connectComponent({
    component: IssueSolveNav,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});